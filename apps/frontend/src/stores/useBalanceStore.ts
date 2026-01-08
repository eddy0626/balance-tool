import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CharacterStats, EnemyStats, SkillCategory, Build, SkillGrade } from '@shared/types';
import { useSkillsStore } from './useSkillsStore';
import { buildsApi, ApiError } from '@/services/api';
import type { MainSkill } from '@/data/skills';
import { mainSkillsData } from '@/data/skills';

// 스킬 오버라이드 (계수, 쿨다운 등)
interface SkillOverride {
  coefficient?: number;
  cooldown?: number;
}

// 스킬별 등급 상태
const defaultSkillGrades: Record<string, SkillGrade> = (() => {
  const grades: Record<string, SkillGrade> = {};
  mainSkillsData.forEach((skill) => {
    grades[skill.id] = 'Normal';
  });
  return grades;
})();

interface BalanceState {
  // 캐릭터 스탯
  stats: CharacterStats;
  setStats: (stats: Partial<CharacterStats>) => void;
  resetStats: () => void;

  // 적 스탯
  enemy: EnemyStats;
  setEnemy: (enemy: Partial<EnemyStats>) => void;

  // 스킬 오버라이드
  skillOverrides: Record<string, SkillOverride>;
  setSkillOverride: (skillId: string, override: Partial<SkillOverride>) => void;
  resetSkillOverrides: () => void;

  // 스킬 등급 (영속됨)
  skillGrades: Record<string, SkillGrade>;
  setSkillGrade: (skillId: string, grade: SkillGrade) => void;
  resetSkillGrades: () => void;

  // 스킬 선택
  currentCategory: SkillCategory;
  setCategory: (category: SkillCategory) => void;
  selectedSkillId: string | null;
  selectSkill: (skillId: string | null) => void;
  getSelectedSkill: () => MainSkill | null;

  // 비교 모드
  compareMode: boolean;
  toggleCompareMode: () => void;
  compareSkillId: string | null;
  selectCompareSkill: (skillId: string | null) => void;
  getCompareSkill: () => MainSkill | null;

  // DPS 모드
  dpsMode: boolean;
  toggleDpsMode: () => void;
  dpsSkillIds: string[];
  toggleDpsSkill: (skillId: string) => void;
  getDpsSkills: () => MainSkill[];
  dpsDuration: number;
  setDpsDuration: (duration: number) => void;

  // 빌드 저장 (API 연동)
  builds: Build[];
  isLoadingBuilds: boolean;
  buildError: string | null;
  fetchBuilds: () => Promise<void>;
  saveBuild: (name: string) => Promise<boolean>;
  loadBuild: (buildId: string) => void;
  deleteBuild: (buildId: string) => Promise<boolean>;
  clearBuildError: () => void;
}

const defaultStats: CharacterStats = {
  // 기본 스탯 (플레이어 레벨 없음)
  hp: 1000,
  atk: 100,
  def: 50,

  // 추가 피해 및 증폭
  flatBonus: 0,          // 장비에서 얻는 깡공
  additiveMod: 0,        // 합연산 증가 (0.1 = 10%)
  multiplicativeMod: 1,  // 곱연산 증폭 (1.3 = 30% 증폭)

  // 치명타
  cri: 5,                // 기본 치명타 확률
  cdmg: 150,             // 기본 치명타 피해 (150%)

  // 유틸리티
  cdr: 0,
  atkSpeed: 1.0,         // 초당 1회 공격
  vamp: 0,

  // 명중/회피
  accuracy: 100,         // 기본 명중률
  evasion: 0,            // 기본 회피율
};

const defaultEnemy: EnemyStats = {
  hp: 500,
  def: 30,
  evasion: 10,           // 일반 몬스터 기본 회피
  type: 'normal',
};

export const useBalanceStore = create<BalanceState>()(
  persist(
    (set, get) => ({
      // 캐릭터 스탯
      stats: { ...defaultStats },
      setStats: (newStats) =>
        set((state) => ({ stats: { ...state.stats, ...newStats } })),
      resetStats: () => set({ stats: { ...defaultStats } }),

      // 적 스탯
      enemy: { ...defaultEnemy },
      setEnemy: (newEnemy) =>
        set((state) => ({ enemy: { ...state.enemy, ...newEnemy } })),

      // 스킬 오버라이드
      skillOverrides: {},
      setSkillOverride: (skillId, override) =>
        set((state) => ({
          skillOverrides: {
            ...state.skillOverrides,
            [skillId]: {
              ...state.skillOverrides[skillId],
              ...override,
            },
          },
        })),
      resetSkillOverrides: () => set({ skillOverrides: {} }),

      // 스킬 등급
      skillGrades: { ...defaultSkillGrades },
      setSkillGrade: (skillId, grade) =>
        set((state) => ({
          skillGrades: {
            ...state.skillGrades,
            [skillId]: grade,
          },
        })),
      resetSkillGrades: () => set({ skillGrades: { ...defaultSkillGrades } }),

      // 스킬 선택
      currentCategory: 'A',
      setCategory: (category) => set({ currentCategory: category }),
      selectedSkillId: null,
      selectSkill: (skillId) => set({ selectedSkillId: skillId }),
      getSelectedSkill: () => {
        const { selectedSkillId, skillOverrides } = get();
        if (!selectedSkillId) return null;
        const skill = useSkillsStore.getState().getSkillById(selectedSkillId);
        if (!skill) return null;
        // 오버라이드 적용
        const override = skillOverrides[selectedSkillId];
        if (override) {
          return {
            ...skill,
            coefficient: override.coefficient ?? skill.coefficient,
            cooldown: override.cooldown ?? skill.cooldown,
          };
        }
        return skill;
      },

      // 비교 모드
      compareMode: false,
      toggleCompareMode: () =>
        set((state) => ({
          compareMode: !state.compareMode,
          compareSkillId: state.compareMode ? null : state.compareSkillId,
        })),
      compareSkillId: null,
      selectCompareSkill: (skillId) => set({ compareSkillId: skillId }),
      getCompareSkill: () => {
        const { compareSkillId, skillOverrides } = get();
        if (!compareSkillId) return null;
        const skill = useSkillsStore.getState().getSkillById(compareSkillId);
        if (!skill) return null;
        // 오버라이드 적용
        const override = skillOverrides[compareSkillId];
        if (override) {
          return {
            ...skill,
            coefficient: override.coefficient ?? skill.coefficient,
            cooldown: override.cooldown ?? skill.cooldown,
          };
        }
        return skill;
      },

      // DPS 모드 (최대 3개 스킬)
      dpsMode: false,
      toggleDpsMode: () =>
        set((state) => ({
          dpsMode: !state.dpsMode,
          dpsSkillIds: state.dpsMode ? [] : state.dpsSkillIds,
        })),
      dpsSkillIds: [],
      toggleDpsSkill: (skillId) =>
        set((state) => {
          const isSelected = state.dpsSkillIds.includes(skillId);
          if (isSelected) {
            // 선택 해제
            return { dpsSkillIds: state.dpsSkillIds.filter((id) => id !== skillId) };
          } else {
            // 최대 3개까지만 선택 가능
            if (state.dpsSkillIds.length >= 3) {
              return state; // 변경 없음
            }
            return { dpsSkillIds: [...state.dpsSkillIds, skillId] };
          }
        }),
      getDpsSkills: () => {
        const { dpsSkillIds, skillOverrides } = get();
        const skillsStore = useSkillsStore.getState();
        return dpsSkillIds
          .map((id) => {
            const skill = skillsStore.getSkillById(id);
            if (!skill) return undefined;
            // 오버라이드 적용
            const override = skillOverrides[id];
            if (override) {
              return {
                ...skill,
                coefficient: override.coefficient ?? skill.coefficient,
                cooldown: override.cooldown ?? skill.cooldown,
              };
            }
            return skill;
          })
          .filter((s): s is MainSkill => s !== undefined);
      },
      dpsDuration: 60,
      setDpsDuration: (duration) => set({ dpsDuration: duration }),

      // 빌드 저장 (API 연동) - 개선됨
      builds: [],
      isLoadingBuilds: false,
      buildError: null,

      clearBuildError: () => set({ buildError: null }),

      fetchBuilds: async () => {
        set({ isLoadingBuilds: true, buildError: null });
        try {
          const response = await buildsApi.getAll();
          // API now returns full CharacterStats - no conversion needed!
          const builds: Build[] = response.map((b) => ({
            id: b.id,
            name: b.name,
            stats: b.stats, // Full stats from API
            selectedSkills: b.selectedSkills,
            createdAt: b.createdAt,
            updatedAt: b.updatedAt,
          }));
          set({ builds, isLoadingBuilds: false });
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to fetch builds';
          console.warn('Failed to fetch builds from API:', error);
          set({ isLoadingBuilds: false, buildError: message });
        }
      },

      saveBuild: async (name) => {
        const { stats, selectedSkillId, dpsSkillIds, builds } = get();
        const selectedSkills = selectedSkillId
          ? [selectedSkillId, ...dpsSkillIds]
          : dpsSkillIds;

        set({ buildError: null });

        try {
          // Send ALL stats to API - no data loss!
          const response = await buildsApi.create({
            name,
            stats, // Full CharacterStats
            selectedSkills,
          });

          const newBuild: Build = {
            id: response.id,
            name: response.name,
            stats: response.stats, // Full stats from response
            selectedSkills: response.selectedSkills,
            createdAt: response.createdAt,
            updatedAt: response.updatedAt,
          };
          set({ builds: [...builds, newBuild] });
          return true;
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to save build';
          console.error('Failed to save build to API:', error);

          // Fallback to local storage only
          const build: Build = {
            id: crypto.randomUUID(),
            name,
            stats: { ...stats },
            selectedSkills,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          set({ builds: [...builds, build], buildError: `${message} (로컬에 저장됨)` });
          return false;
        }
      },

      loadBuild: (buildId) => {
        const { builds } = get();
        const build = builds.find((b) => b.id === buildId);
        if (build) {
          set({
            stats: { ...build.stats }, // Full stats restored
            selectedSkillId: build.selectedSkills[0] || null,
            dpsSkillIds: build.selectedSkills.slice(1),
          });
        }
      },

      deleteBuild: async (buildId) => {
        set({ buildError: null });
        try {
          await buildsApi.delete(buildId);
          set((state) => ({
            builds: state.builds.filter((b) => b.id !== buildId),
          }));
          return true;
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to delete build';
          console.error('Failed to delete build from API:', error);
          // Still remove from local state
          set((state) => ({
            builds: state.builds.filter((b) => b.id !== buildId),
            buildError: message,
          }));
          return false;
        }
      },
    }),
    {
      name: 'balance-tool-storage',
      partialize: (state) => ({
        stats: state.stats,
        enemy: state.enemy,
        dpsDuration: state.dpsDuration,
        skillOverrides: state.skillOverrides,
        skillGrades: state.skillGrades,
        // Don't persist builds - always fetch from API
      }),
    }
  )
);

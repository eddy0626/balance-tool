import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CharacterStats, EnemyStats, Skill, SkillCategory, Build } from '@shared/types';
import { useSkillsStore } from './useSkillsStore';
import { buildsApi, ApiError } from '@/services/api';

interface BalanceState {
  // 캐릭터 스탯
  stats: CharacterStats;
  setStats: (stats: Partial<CharacterStats>) => void;
  resetStats: () => void;

  // 적 스탯
  enemy: EnemyStats;
  setEnemy: (enemy: Partial<EnemyStats>) => void;

  // 스킬 선택
  currentCategory: SkillCategory;
  setCategory: (category: SkillCategory) => void;
  selectedSkillId: string | null;
  selectSkill: (skillId: string | null) => void;
  getSelectedSkill: () => Skill | null;

  // 비교 모드
  compareMode: boolean;
  toggleCompareMode: () => void;
  compareSkillId: string | null;
  selectCompareSkill: (skillId: string | null) => void;
  getCompareSkill: () => Skill | null;

  // DPS 모드
  dpsMode: boolean;
  toggleDpsMode: () => void;
  dpsSkillIds: string[];
  toggleDpsSkill: (skillId: string) => void;
  getDpsSkills: () => Skill[];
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
  hp: 1000,
  atk: 100,
  def: 50,
  cri: 0,
  cdmg: 150,
  cdr: 0,
  spd: 100,
  vamp: 0,
};

const defaultEnemy: EnemyStats = {
  hp: 500,
  def: 30,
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

      // 스킬 선택
      currentCategory: 'A',
      setCategory: (category) => set({ currentCategory: category }),
      selectedSkillId: null,
      selectSkill: (skillId) => set({ selectedSkillId: skillId }),
      getSelectedSkill: () => {
        const { selectedSkillId } = get();
        if (!selectedSkillId) return null;
        return useSkillsStore.getState().getSkillById(selectedSkillId) || null;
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
        const { compareSkillId } = get();
        if (!compareSkillId) return null;
        return useSkillsStore.getState().getSkillById(compareSkillId) || null;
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
        const { dpsSkillIds } = get();
        const skillsStore = useSkillsStore.getState();
        return dpsSkillIds
          .map((id) => skillsStore.getSkillById(id))
          .filter((s): s is Skill => s !== undefined);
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
        // Don't persist builds - always fetch from API
      }),
    }
  )
);

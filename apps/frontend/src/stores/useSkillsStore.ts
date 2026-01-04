import { create } from 'zustand';
import type { Skill, SkillCategory } from '@shared/types';
import { skillsApi, SkillResponse } from '@/services/api';
import { skillsData as localSkillsData } from '@/data/skills';

interface SkillsState {
  skills: Record<SkillCategory, Skill[]>;
  isLoading: boolean;
  error: string | null;
  isOnline: boolean;

  // Actions
  fetchSkills: () => Promise<void>;
  getSkillById: (id: string) => Skill | undefined;
  getAllSkills: () => Skill[];
}

function mapResponseToSkill(res: SkillResponse): Skill {
  return {
    id: res.id,
    name: res.name,
    type: res.type as 'passive' | 'active',
    category: res.category as SkillCategory,
    desc: res.desc,
    coefficient: res.coefficient,
    cooldown: res.cooldown,
    special: res.special ?? undefined,
    chainDamage: res.chainDamage ?? undefined,
    maxStacks: res.maxStacks ?? undefined,
    hpPercent: res.hpPercent ?? undefined,
    armorBreak: res.armorBreak ?? undefined,
    atkBonus: res.atkBonus ?? undefined,
    vampBonus: res.vampBonus ?? undefined,
  };
}

function groupByCategory(skills: Skill[]): Record<SkillCategory, Skill[]> {
  const grouped: Record<SkillCategory, Skill[]> = { A: [], B: [], C: [], D: [], E: [] };
  for (const skill of skills) {
    if (grouped[skill.category]) {
      grouped[skill.category].push(skill);
    }
  }
  return grouped;
}

export const useSkillsStore = create<SkillsState>((set, get) => ({
  skills: localSkillsData, // Start with local data as fallback
  isLoading: false,
  error: null,
  isOnline: false,

  fetchSkills: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await skillsApi.getAll();
      const skills = response.map(mapResponseToSkill);
      set({
        skills: groupByCategory(skills),
        isLoading: false,
        isOnline: true,
      });
    } catch (error) {
      console.warn('Failed to fetch skills from API, using local data:', error);
      set({
        skills: localSkillsData,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch skills',
        isOnline: false,
      });
    }
  },

  getSkillById: (id: string) => {
    const { skills } = get();
    for (const category of Object.values(skills)) {
      const skill = category.find(s => s.id === id);
      if (skill) return skill;
    }
    return undefined;
  },

  getAllSkills: () => {
    const { skills } = get();
    return Object.values(skills).flat();
  },
}));

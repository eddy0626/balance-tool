import { create } from 'zustand';
import { skillsApi, SkillResponse } from '@/services/api';
import { mainSkillsData, type MainSkill } from '@/data/skills';

interface SkillsState {
  skills: MainSkill[];
  isLoading: boolean;
  error: string | null;
  isOnline: boolean;

  // Actions
  fetchSkills: () => Promise<void>;
  getSkillById: (id: string) => MainSkill | undefined;
  getAllSkills: () => MainSkill[];
}

function mapResponseToMainSkill(res: SkillResponse): MainSkill {
  return {
    id: res.id,
    name: res.name,
    type: res.type as 'passive' | 'active',
    category: res.category as MainSkill['category'],
    desc: res.desc,
    coefficient: res.coefficient,
    cooldown: res.cooldown,
    slot: res.slot as MainSkill['slot'],
    currentGrade: res.currentGrade as MainSkill['currentGrade'],
    radius: res.radius ?? 0,
    duration: res.duration ?? 0,
    uniqueEffect: typeof res.uniqueEffect === 'string' ? JSON.parse(res.uniqueEffect) : res.uniqueEffect,
    legendaryEffect: typeof res.legendaryEffect === 'string' ? JSON.parse(res.legendaryEffect) : res.legendaryEffect,
    uniqueEffects: typeof res.uniqueEffects === 'string' ? JSON.parse(res.uniqueEffects) : res.uniqueEffects,
    legendaryEffects: typeof res.legendaryEffects === 'string' ? JSON.parse(res.legendaryEffects) : res.legendaryEffects,
  };
}

export const useSkillsStore = create<SkillsState>((set, get) => ({
  skills: mainSkillsData, // Start with local data as fallback
  isLoading: false,
  error: null,
  isOnline: false,

  fetchSkills: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await skillsApi.getAll();
      const skills = response.map(mapResponseToMainSkill);
      set({
        skills,
        isLoading: false,
        isOnline: true,
      });
    } catch (error) {
      console.warn('Failed to fetch skills from API, using local data:', error);
      set({
        skills: mainSkillsData,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch skills',
        isOnline: false,
      });
    }
  },

  getSkillById: (id: string) => {
    const { skills } = get();
    return skills.find(s => s.id === id);
  },

  getAllSkills: () => {
    return get().skills;
  },
}));

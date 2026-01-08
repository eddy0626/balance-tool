import type { CharacterStats } from '@shared/types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      code: 'UNKNOWN_ERROR',
      message: 'Request failed'
    }));
    throw new ApiError(
      error.code || 'HTTP_ERROR',
      error.message || `HTTP ${response.status}`,
      response.status,
      error.details
    );
  }

  return response.json();
}

// Skills API
export const skillsApi = {
  getAll: () => request<SkillResponse[]>('/skills'),
  getById: (id: string) => request<SkillResponse>(`/skills/${id}`),
  getByCategory: (category: string) => request<SkillResponse[]>(`/skills/category/${category}`),
  create: (skill: SkillInput) => request<SkillResponse>('/skills', {
    method: 'POST',
    body: JSON.stringify(skill),
  }),
  update: (id: string, skill: Partial<SkillInput>) => request<SkillResponse>(`/skills/${id}`, {
    method: 'PUT',
    body: JSON.stringify(skill),
  }),
  delete: (id: string) => request<{ success: boolean }>(`/skills/${id}`, {
    method: 'DELETE',
  }),
};

// Builds API - Now uses full CharacterStats
export const buildsApi = {
  getAll: () => request<BuildResponse[]>('/builds'),
  getById: (id: string) => request<BuildResponse>(`/builds/${id}`),
  create: (build: BuildInput) => request<BuildResponse>('/builds', {
    method: 'POST',
    body: JSON.stringify(build),
  }),
  update: (id: string, build: Partial<BuildInput>) => request<BuildResponse>(`/builds/${id}`, {
    method: 'PUT',
    body: JSON.stringify(build),
  }),
  delete: (id: string) => request<{ success: boolean }>(`/builds/${id}`, {
    method: 'DELETE',
  }),
};

// Version History API
export const versionsApi = {
  getAll: () => request<VersionResponse[]>('/versions'),
  getByVersion: (version: string) => request<VersionDetailResponse>(`/versions/${version}`),
  create: (input: VersionInput) => request<VersionResponse>('/versions', {
    method: 'POST',
    body: JSON.stringify(input),
  }),
};

// Simulation API
export const simulationsApi = {
  getAll: () => request<SimulationResponse[]>('/simulations'),
  create: (input: SimulationInput) => request<SimulationResponse>('/simulations', {
    method: 'POST',
    body: JSON.stringify(input),
  }),
};

// Health check
export const healthApi = {
  check: () => request<{ status: string; timestamp: string }>('/health'),
};

// Types
export interface SkillResponse {
  id: string;
  dbId: string;
  name: string;
  type: string;
  category: string;
  desc: string;
  coefficient: number;
  cooldown: number | null;
  // Main skill fields (grade system)
  slot: string | null;
  currentGrade: string | null;
  radius: number | null;
  duration: number | null;
  uniqueEffect: string | object | null;
  legendaryEffect: string | object | null;
  uniqueEffects: string | object | null;
  legendaryEffects: string | object | null;
  // Legacy fields (kept for compatibility)
  special: string | null;
  chainDamage: number[] | null;
  maxStacks: number | null;
  hpPercent: number | null;
  armorBreak: number | null;
  atkBonus: number | null;
  vampBonus: number | null;
}

export interface SkillInput {
  skillId: string;
  name: string;
  type: string;
  category: string;
  desc: string;
  coefficient: number;
  cooldown?: number | null;
  special?: string | null;
  chainDamage?: number[] | null;
  maxStacks?: number | null;
  hpPercent?: number | null;
  armorBreak?: number | null;
  atkBonus?: number | null;
  vampBonus?: number | null;
}

// Build types - Now uses full CharacterStats
export interface BuildResponse {
  id: string;
  name: string;
  stats: CharacterStats;
  selectedSkills: string[];
  createdAt: string;
  updatedAt: string;
}

export interface BuildInput {
  name: string;
  stats: CharacterStats;
  selectedSkills: string[];
}

// Version types
export interface VersionResponse {
  id: string;
  version: string;
  changelog: string | null;
  createdAt: string;
  skillCount: number;
}

export interface VersionDetailResponse {
  version: string;
  skills: SkillResponse[];
  changelog: string | null;
  createdAt: string;
}

export interface VersionInput {
  version: string;
  changelog?: string;
}

// Simulation types
export interface SimulationResponse {
  id: string;
  buildId: string | null;
  stats: CharacterStats;
  enemy: {
    hp: number;
    def: number;
    type: string;
  };
  skillIds: string[];
  result: {
    totalDamage: number;
    dps: number;
  };
  createdAt: string;
}

export interface SimulationInput {
  buildId?: string;
  stats: CharacterStats;
  enemy: {
    hp: number;
    def: number;
    type: string;
  };
  skillIds: string[];
  result: {
    totalDamage: number;
    dps: number;
  };
}

export { ApiError };

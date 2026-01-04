// ===== 스킬 타입 =====
export type SkillCategory = 'A' | 'B' | 'C' | 'D' | 'E';
export type SkillType = 'passive' | 'active';
export type SpecialType =
  | 'perfectDodge'
  | 'cooldownRecovery'
  | 'airTime'
  | 'freeze'
  | 'debuff'
  | 'mark'
  | 'domino'
  | 'execute'
  | 'storedDamage'
  | 'berserk'
  | 'vampire';

export interface Skill {
  id: string;
  name: string;
  type: SkillType;
  category: SkillCategory;
  desc: string;
  coefficient: number;
  cooldown: number | null;
  special?: SpecialType;
  chainDamage?: number[];
  maxStacks?: number;
  hpPercent?: number;
  armorBreak?: number;
  atkBonus?: number;
  vampBonus?: number;
}

export interface SkillsData {
  [key: string]: Skill[];
}

export const CategoryNames: Record<SkillCategory, string> = {
  A: '대쉬/회피',
  B: '점프/공중',
  C: '군중제어',
  D: '표식/폭발',
  E: '방어/카운터',
};

// ===== 스탯 타입 =====
export interface CharacterStats {
  hp: number;
  atk: number;
  def: number;
  cri: number;
  cdmg: number;
  cdr: number;
  spd: number;
  vamp: number;
}

export interface EnemyStats {
  hp: number;
  def: number;
  type: 'normal' | 'elite' | 'boss';
}

// ===== 밸런스 판정 타입 =====
export type BalanceRating = 'too_weak' | 'weak' | 'balanced' | 'strong' | 'too_strong';

export interface BalanceResult {
  rating: BalanceRating;
  killTime: number;           // 적 처치 예상 시간 (초)
  targetKillTime: number;     // 목표 처치 시간 (초)
  dpsRatio: number;           // 실제 DPS / 기준 DPS
  message: string;
  suggestion?: string;
}

export interface EnemyPreset {
  name: string;
  hp: number;
  def: number;
  targetKillTime: number;     // 이 적을 처치하는 목표 시간 (초)
}

// ===== 계산 결과 타입 =====
export interface BreakdownItem {
  label: string;
  value: string | number;
}

export interface DamageResult {
  label: string;
  value: number | string;
  highlight?: boolean;
  isCrit?: boolean;
  isInfo?: boolean;
  breakdown?: BreakdownItem[];
}

// ===== DPS 계산 타입 =====
export interface SkillRotation {
  skillId: string;
  order: number;
}

export interface DPSResult {
  totalDamage: number;
  totalTime: number;
  dps: number;
  skillBreakdown: {
    skillId: string;
    skillName: string;
    damage: number;
    cooldown: number;
    uses: number;
  }[];
}

// ===== 빌드/프리셋 타입 =====
export interface Build {
  id: string;
  name: string;
  stats: CharacterStats;
  selectedSkills: string[];
  createdAt: string;
  updatedAt: string;
}

// ===== API 타입 =====
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

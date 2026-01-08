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

// ===== 등급 시스템 =====
export type SkillGrade = 'Normal' | 'Rare' | 'Unique' | 'Legendary';
export type SkillSlot = 'Q' | 'E' | 'R';

export const GradeNames: Record<SkillGrade, string> = {
  Normal: '노멀',
  Rare: '레어',
  Unique: '유니크',
  Legendary: '레전드',
};

export const GradeColors: Record<SkillGrade, string> = {
  Normal: '#9CA3AF',   // gray
  Rare: '#3B82F6',     // blue
  Unique: '#A855F7',   // purple
  Legendary: '#F59E0B', // amber/gold
};

// 등급별 효과 인터페이스
export interface GradeEffect {
  name: string;           // 효과 이름 (예: "확장 검기")
  description: string;    // 효과 설명
  type: 'buff' | 'damage' | 'cc' | 'utility';
}

export interface UniqueEffects {
  rangeMultiplier?: number;      // 범위 증가 배율 (칼날 폭풍)
  followPlayer?: boolean;        // 플레이어 추적 (번개 영역)
  burnDuration?: number;         // 소각 지속시간 (심판의 낙성)
  burnDamageRatio?: number;      // 소각 데미지 비율
}

export interface LegendaryEffects {
  pullEffect?: boolean;          // 적 끌어당김 (칼날 폭풍)
  pullForce?: number;            // 끌어당기는 힘
  finalExplosion?: boolean;      // 종료 폭발 (번개 영역)
  explosionDamageRatio?: number; // 폭발 데미지 비율
  finalJudgment?: boolean;       // 최후의 심판 (심판의 낙성)
  secondExplosionDelay?: number; // 2차 폭발 딜레이
  secondExplosionRatio?: number; // 2차 폭발 데미지 비율
}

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
  // 등급 시스템 필드
  slot?: SkillSlot;
  currentGrade?: SkillGrade;
  radius?: number;
  duration?: number;
  uniqueEffect?: GradeEffect;
  legendaryEffect?: GradeEffect;
  uniqueEffects?: UniqueEffects;
  legendaryEffects?: LegendaryEffects;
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

// ===== 스탯 타입 (핵앤슬래시 공식 적용) =====
export interface CharacterStats {
  // 기본 스탯 (플레이어 레벨 없음 - 적 레벨 기준으로 계산)
  hp: number;             // 체력
  atk: number;            // 기본 공격력 (Base)
  def: number;            // 방어력 (Armor)

  // 추가 피해 (Flat Bonus) - 장비에서 얻는 깡공
  flatBonus: number;

  // 합연산 증가 (Additive Mods) - "물리 피해 10% 증가" 등
  // 0.1 = 10% 증가
  additiveMod: number;

  // 곱연산 증폭 (Multiplicative Mods) - "최종 데미지 30% 증폭" 등
  // 1.3 = 30% 증폭 (기본값 1.0)
  multiplicativeMod: number;

  // 치명타
  cri: number;            // 치명타 확률 (0-100)
  cdmg: number;           // 치명타 피해 배율 (기본 150 = 1.5배)

  // 유틸리티
  cdr: number;            // 쿨타임 감소 (0-80, 하드캡)
  atkSpeed: number;       // 공격 속도 (기본 1.0 = 초당 1회)
  vamp: number;           // 흡혈률 (%)

  // 명중/회피
  accuracy: number;       // 명중률
  evasion: number;        // 회피율
}

export interface EnemyStats {
  // 레벨 없음 - 방어율은 순수 방어력 기반으로 계산
  hp: number;
  def: number;            // 방어력 (Armor)
  evasion: number;        // 회피율
  type: 'normal' | 'elite' | 'boss';
}

// ===== 밸런스 상수 =====
export const BALANCE_CONSTANTS = {
  ARMOR_K: 50,            // 방어율 계산 상수 (K)
  CDR_CAP: 80,            // 쿨타임 감소 최대치 (%)
  CRIT_CAP: 100,          // 치명타 확률 최대치 (%)
  EVASION_ENTROPY: 0.8,   // 회피 효율 상수
  LEVEL_GROWTH_RATE: 1.15, // 레벨당 성장률 (15%)
};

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
  evasion: number;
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
  expectedDps: number;        // 기대 DPS (치명타 기대값 포함)
  hitChance: number;          // 명중률
  skillBreakdown: {
    skillId: string;
    skillName: string;
    damage: number;
    expectedDamage: number;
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

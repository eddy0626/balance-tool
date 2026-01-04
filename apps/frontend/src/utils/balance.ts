import type { EnemyPreset, BalanceResult, BalanceRating, EnemyStats, CharacterStats, Skill } from '@shared/types';
import { calculateDPS } from './damage';

// ===== 적 프리셋 정의 =====
export const ENEMY_PRESETS: Record<EnemyStats['type'], EnemyPreset> = {
  normal: {
    name: '일반 몬스터',
    hp: 500,
    def: 30,
    targetKillTime: 3,  // 3초 내 처치 목표
  },
  elite: {
    name: '엘리트 몬스터',
    hp: 2000,
    def: 60,
    targetKillTime: 10,  // 10초 내 처치 목표
  },
  boss: {
    name: '보스 몬스터',
    hp: 10000,
    def: 100,
    targetKillTime: 60,  // 60초 내 처치 목표
  },
};

// ===== 밸런스 기준 =====
// DPS 비율에 따른 밸런스 판정
// ratio = 실제 킬타임 / 목표 킬타임
// ratio < 0.5: 너무 강함 (목표의 절반 시간에 처치)
// ratio 0.5~0.8: 강함
// ratio 0.8~1.2: 균형
// ratio 1.2~1.5: 약함
// ratio > 1.5: 너무 약함

const BALANCE_THRESHOLDS = {
  tooStrong: 0.5,
  strong: 0.8,
  balanced: 1.2,
  weak: 1.5,
};

export function evaluateBalance(
  skills: Skill[],
  stats: CharacterStats,
  enemy: EnemyStats
): BalanceResult {
  const preset = ENEMY_PRESETS[enemy.type];

  // DPS 계산 (목표 시간 동안)
  const duration = preset.targetKillTime;
  const dpsResult = calculateDPS(skills, stats, enemy, duration);

  // 킬타임 계산
  const killTime = dpsResult.dps > 0 ? enemy.hp / dpsResult.dps : Infinity;
  const ratio = killTime / preset.targetKillTime;
  const dpsRatio = preset.targetKillTime / killTime; // 기준 대비 DPS

  // 밸런스 판정
  let rating: BalanceRating;
  let message: string;
  let suggestion: string | undefined;

  if (ratio < BALANCE_THRESHOLDS.tooStrong) {
    rating = 'too_strong';
    message = '매우 강함 - 밸런스 조정 필요';
    suggestion = `스킬 계수를 ${Math.round((1 - 1/dpsRatio) * 100)}% 정도 낮추는 것을 권장합니다.`;
  } else if (ratio < BALANCE_THRESHOLDS.strong) {
    rating = 'strong';
    message = '강함 - 약간의 조정 고려';
    suggestion = `현재 목표보다 ${Math.round((1 - ratio) * 100)}% 빠르게 처치합니다.`;
  } else if (ratio < BALANCE_THRESHOLDS.balanced) {
    rating = 'balanced';
    message = '균형 - 적절한 밸런스';
  } else if (ratio < BALANCE_THRESHOLDS.weak) {
    rating = 'weak';
    message = '약함 - 버프 고려';
    suggestion = `목표보다 ${Math.round((ratio - 1) * 100)}% 느립니다.`;
  } else {
    rating = 'too_weak';
    message = '매우 약함 - 상향 조정 필요';
    suggestion = `스킬 계수를 ${Math.round((dpsRatio - 1) * -100)}% 정도 높이는 것을 권장합니다.`;
  }

  return {
    rating,
    killTime: Math.round(killTime * 10) / 10,
    targetKillTime: preset.targetKillTime,
    dpsRatio: Math.round(dpsRatio * 100) / 100,
    message,
    suggestion,
  };
}

// 밸런스 등급별 색상
export const BALANCE_COLORS: Record<BalanceRating, string> = {
  too_strong: '#ff4444',
  strong: '#ffaa00',
  balanced: '#44ff44',
  weak: '#ffaa00',
  too_weak: '#ff4444',
};

// 밸런스 등급별 아이콘
export const BALANCE_ICONS: Record<BalanceRating, string> = {
  too_strong: '⚠️',
  strong: '📈',
  balanced: '✅',
  weak: '📉',
  too_weak: '⚠️',
};

// 밸런스 등급 한글 이름
export const BALANCE_LABELS: Record<BalanceRating, string> = {
  too_strong: '매우 강함',
  strong: '강함',
  balanced: '균형',
  weak: '약함',
  too_weak: '매우 약함',
};

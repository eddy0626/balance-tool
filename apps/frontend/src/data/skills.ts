import type { Skill, SkillSlot, SkillGrade, GradeEffect, UniqueEffects, LegendaryEffects } from '@shared/types';

// ===== 주요 전투 스킬 (등급 시스템 적용) =====
export interface MainSkill extends Skill {
  slot: SkillSlot;
  currentGrade: SkillGrade;
  radius: number;
  duration: number;
  uniqueEffect: GradeEffect;
  legendaryEffect: GradeEffect;
  uniqueEffects: UniqueEffects;
  legendaryEffects: LegendaryEffects;
}

export const mainSkillsData: MainSkill[] = [
  // Q 스킬: 칼날 폭풍
  {
    id: 'q1',
    name: '칼날 폭풍',
    type: 'active',
    category: 'A',
    desc: '플레이어 주변에 회전하는 검기를 생성하여 범위 내 적에게 지속 피해',
    coefficient: 150,
    cooldown: 12,
    slot: 'Q',
    currentGrade: 'Normal',
    radius: 5,
    duration: 3,
    uniqueEffect: {
      name: '확장 검기',
      description: '스킬 범위가 1.5배 증가',
      type: 'buff',
    },
    legendaryEffect: {
      name: '적 끌어당김',
      description: '피격된 적을 플레이어 방향으로 끌어당김',
      type: 'cc',
    },
    uniqueEffects: {
      rangeMultiplier: 1.5,
    },
    legendaryEffects: {
      pullEffect: true,
      pullForce: 10,
    },
  },
  // E 스킬: 번개 영역
  {
    id: 'e1_main',
    name: '번개 영역',
    type: 'active',
    category: 'C',
    desc: '지정 위치에 번개 영역 생성, 범위 내 적에게 지속 피해 및 이동속도 감소',
    coefficient: 200,
    cooldown: 14,
    slot: 'E',
    currentGrade: 'Normal',
    radius: 4,
    duration: 4,
    uniqueEffect: {
      name: '플레이어 추적',
      description: '번개 영역이 플레이어를 따라다님',
      type: 'utility',
    },
    legendaryEffect: {
      name: '종료 폭발',
      description: '지속시간 종료 시 범위 폭발 데미지',
      type: 'damage',
    },
    uniqueEffects: {
      followPlayer: true,
    },
    legendaryEffects: {
      finalExplosion: true,
      explosionDamageRatio: 1.0,
    },
  },
  // R 스킬: 심판의 낙성
  {
    id: 'r1',
    name: '심판의 낙성',
    type: 'active',
    category: 'D',
    desc: '지정 위치에 거대한 운석을 떨어뜨려 범위 내 적에게 대량 피해',
    coefficient: 500,
    cooldown: 30,
    slot: 'R',
    currentGrade: 'Normal',
    radius: 6,
    duration: 0,
    uniqueEffect: {
      name: '소각 장판',
      description: '착탄 지점에 화염 장판 생성, 지속 화상 피해',
      type: 'damage',
    },
    legendaryEffect: {
      name: '최후의 심판',
      description: '일정 시간 후 2차 폭발 발생',
      type: 'damage',
    },
    uniqueEffects: {
      burnDuration: 3,
      burnDamageRatio: 0.2,
    },
    legendaryEffects: {
      finalJudgment: true,
      secondExplosionDelay: 0.5,
      secondExplosionRatio: 0.5,
    },
  },
];

// 주요 스킬만 사용 (카테고리별 스킬 제거됨)
export function getSkillById(id: string): MainSkill | undefined {
  return mainSkillsData.find(s => s.id === id);
}

export function getAllSkills(): MainSkill[] {
  return mainSkillsData;
}

// ===== 주요 스킬 헬퍼 함수 =====
export function getMainSkillById(id: string): MainSkill | undefined {
  return mainSkillsData.find(s => s.id === id);
}

export function getMainSkillBySlot(slot: SkillSlot): MainSkill | undefined {
  return mainSkillsData.find(s => s.slot === slot);
}

export function getAllMainSkills(): MainSkill[] {
  return mainSkillsData;
}

/**
 * 등급별 추가 피해 계산 (레전드 효과 적용)
 * 기본 데미지에 등급 효과 보너스를 추가하여 반환
 *
 * @param skill - 스킬 데이터 (등급 포함)
 * @param baseDamage - 기본 피해량
 * @returns 등급 효과가 적용된 총 피해량
 */
export function calculateGradeBonus(skill: MainSkill, baseDamage: number): number {
  let bonusDamage = 0;

  // 레전드 등급: 추가 폭발/2차 폭발 효과
  if (skill.currentGrade === 'Legendary') {
    // 종료 폭발 (번개 영역)
    if (skill.legendaryEffects.explosionDamageRatio) {
      bonusDamage += baseDamage * skill.legendaryEffects.explosionDamageRatio;
    }
    // 2차 폭발 (심판의 낙성)
    if (skill.legendaryEffects.secondExplosionRatio) {
      bonusDamage += baseDamage * skill.legendaryEffects.secondExplosionRatio;
    }
  }

  // 유니크 등급 이상: 화상 지속 피해
  if ((skill.currentGrade === 'Unique' || skill.currentGrade === 'Legendary')
      && skill.uniqueEffects.burnDamageRatio && skill.uniqueEffects.burnDuration) {
    // 화상 총 피해 = 기본피해 × 비율 × 지속시간
    bonusDamage += baseDamage * skill.uniqueEffects.burnDamageRatio * skill.uniqueEffects.burnDuration;
  }

  return bonusDamage;
}

// 등급별 범위 계산
export function calculateSkillRadius(skill: MainSkill): number {
  let radius = skill.radius;

  if (skill.currentGrade === 'Unique' || skill.currentGrade === 'Legendary') {
    if (skill.uniqueEffects.rangeMultiplier) {
      radius *= skill.uniqueEffects.rangeMultiplier;
    }
  }

  return radius;
}

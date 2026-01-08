import type { CharacterStats, EnemyStats, DamageResult, DPSResult } from '@shared/types';
import type { MainSkill } from '@/data/skills';

// ===== 밸런스 상수 (shared/types와 동기화) =====
import { BALANCE_CONSTANTS } from '@shared/types';

const CONSTANTS = {
  ARMOR_K: BALANCE_CONSTANTS.ARMOR_K,  // 방어율 계산 상수 (타입에서 가져옴)
  CDR_CAP: BALANCE_CONSTANTS.CDR_CAP,  // 쿨타임 감소 최대치 (%)
  CRIT_CAP: BALANCE_CONSTANTS.CRIT_CAP, // 치명타 확률 최대치 (%)
  EVASION_ENTROPY: BALANCE_CONSTANTS.EVASION_ENTROPY, // 회피 효율 상수
};

// ===== 기본 공식들 =====

/**
 * 방어율 계산 (레벨 없는 버전)
 * DR% = Armor / (Armor + K)
 * 점진적 감소 (Diminishing Returns) 적용
 */
export function calculateArmorMitigation(
  armor: number,
  armorBreak = 0
): number {
  const effectiveArmor = armor * (1 - armorBreak / 100);
  const denominator = effectiveArmor + CONSTANTS.ARMOR_K;
  if (denominator <= 0) return 0;
  return effectiveArmor / denominator;
}

/**
 * 명중률 계산
 * HitChance = Accuracy / (Accuracy + Evasion × Entropy)
 */
export function calculateHitChance(accuracy: number, evasion: number): number {
  const denominator = accuracy + evasion * CONSTANTS.EVASION_ENTROPY;
  if (denominator <= 0) return 1;
  return Math.min(1, accuracy / denominator);
}

/**
 * 실제 쿨다운 계산 (하드캡 적용)
 * 실제CDR = min(CDR, 80%)
 */
export function calculateEffectiveCooldown(baseCooldown: number, cdr: number): number {
  const effectiveCdr = Math.min(cdr, CONSTANTS.CDR_CAP);
  return baseCooldown * (1 - effectiveCdr / 100);
}

/**
 * 최종 피해 계산 (PC 핵앤슬래시 공식)
 * FinalDamage = (Base + FlatBonus) × (1 + AddMod) × MultMod × SkillCoef × (1 - DR)
 */
export function calculateFinalDamage(
  baseAtk: number,
  flatBonus: number,
  additiveMod: number,
  multiplicativeMod: number,
  skillCoefficient: number,
  armorMitigation: number
): number {
  const baseDamage = (baseAtk + flatBonus) * (1 + additiveMod) * multiplicativeMod;
  const afterCoef = baseDamage * (skillCoefficient / 100);
  const afterArmor = afterCoef * (1 - armorMitigation);
  return afterArmor;
}

/**
 * 치명타 기대값 계산
 * ExpectedDmg = BaseDmg × (1 + CritChance × (CritMulti - 1))
 */
export function calculateCritExpectedDamage(
  baseDamage: number,
  critChance: number,
  critMultiplier: number
): number {
  const effectiveCritChance = Math.min(critChance, CONSTANTS.CRIT_CAP) / 100;
  const critMulti = critMultiplier / 100; // 150% -> 1.5
  return baseDamage * (1 + effectiveCritChance * (critMulti - 1));
}

/**
 * 치명타 피해 계산
 */
export function calculateCritDamage(baseDamage: number, cdmg: number): number {
  return baseDamage * (cdmg / 100);
}

// ===== 스킬 피해 계산 =====

export function calculateSkillDamage(
  skill: MainSkill,
  stats: CharacterStats,
  enemy: EnemyStats
): DamageResult[] {
  const results: DamageResult[] = [];

  // 방어율 계산
  const armorBreak = skill.armorBreak || 0;
  const armorMitigation = calculateArmorMitigation(enemy.def, armorBreak);
  const damageReduction = armorMitigation * 100;

  // 명중률 계산
  const hitChance = calculateHitChance(stats.accuracy, enemy.evasion);
  const hitChancePercent = hitChance * 100;

  // 최종 피해 계산
  const baseDamage = calculateFinalDamage(
    stats.atk,
    stats.flatBonus,
    stats.additiveMod,
    stats.multiplicativeMod,
    skill.coefficient,
    armorMitigation
  );

  // 치명타 피해
  const critDamage = calculateCritDamage(baseDamage, stats.cdmg);

  // 기대 피해 (치명타 기대값)
  const expectedDamage = calculateCritExpectedDamage(baseDamage, stats.cri, stats.cdmg);

  // 명중률 적용한 기대 피해
  const finalExpectedDamage = expectedDamage * hitChance;

  // 기본 피해 결과
  results.push({
    label: '기본 피해',
    value: Math.round(baseDamage),
    highlight: true,
    breakdown: [
      { label: '기본 ATK', value: stats.atk },
      { label: '추가 피해', value: `+${stats.flatBonus}` },
      { label: '합연산', value: `×${(1 + stats.additiveMod).toFixed(2)}` },
      { label: '곱연산', value: `×${stats.multiplicativeMod.toFixed(2)}` },
      { label: '스킬 계수', value: `${skill.coefficient}%` },
      { label: '방어 감소', value: `${damageReduction.toFixed(1)}%` },
      ...(armorBreak > 0 ? [{ label: '방어 관통', value: `${armorBreak}%` }] : []),
    ],
  });

  // 치명타 피해 결과
  results.push({
    label: '치명타 피해',
    value: Math.round(critDamage),
    isCrit: true,
    breakdown: [
      { label: '기본 피해', value: Math.round(baseDamage) },
      { label: 'CDMG', value: `${stats.cdmg}%` },
    ],
  });

  // 기대 피해 결과
  results.push({
    label: '기대 피해',
    value: Math.round(expectedDamage),
    breakdown: [
      { label: '치명타 확률', value: `${Math.min(stats.cri, CONSTANTS.CRIT_CAP)}%` },
      { label: '치명타 배율', value: `${stats.cdmg}%` },
      { label: '기대값 공식', value: `×${(1 + (Math.min(stats.cri, CONSTANTS.CRIT_CAP) / 100) * (stats.cdmg / 100 - 1)).toFixed(3)}` },
    ],
  });

  // 명중률 적용 기대 피해
  if (hitChance < 1) {
    results.push({
      label: '명중 기대 피해',
      value: Math.round(finalExpectedDamage),
      breakdown: [
        { label: '기대 피해', value: Math.round(expectedDamage) },
        { label: '명중률', value: `${hitChancePercent.toFixed(1)}%` },
        { label: '적 회피', value: enemy.evasion },
      ],
    });
  }

  // 쿨다운 계산 (하드캡 적용)
  if (skill.cooldown) {
    const reducedCooldown = calculateEffectiveCooldown(skill.cooldown, stats.cdr);
    const isOverCap = stats.cdr > CONSTANTS.CDR_CAP;

    results.push({
      label: '쿨다운',
      value: `${reducedCooldown.toFixed(1)}초`,
      isInfo: true,
      breakdown: [
        { label: '기본 쿨다운', value: `${skill.cooldown}초` },
        { label: 'CDR', value: `${stats.cdr}%` },
        ...(isOverCap
          ? [{ label: '하드캡 적용', value: `${CONSTANTS.CDR_CAP}% (${stats.cdr - CONSTANTS.CDR_CAP}% 초과)` }]
          : []),
      ],
    });
  }

  // 흡혈량
  if (stats.vamp > 0) {
    const vampHeal = baseDamage * (stats.vamp / 100);
    results.push({
      label: '흡혈량',
      value: Math.round(vampHeal),
      isInfo: true,
      breakdown: [
        { label: '기본 피해', value: Math.round(baseDamage) },
        { label: '흡혈률', value: `${stats.vamp}%` },
      ],
    });
  }

  return results;
}

// ===== DPS 계산 =====

/**
 * DPS 계산 (PC 핵앤슬래시 공식)
 * DPS = AvgHitDmg × AtkSpeed × CritExpected × HitChance
 */
export function calculateDPS(
  skills: MainSkill[],
  stats: CharacterStats,
  enemy: EnemyStats,
  duration: number = 60
): DPSResult {
  let totalDamage = 0;
  const skillBreakdown: DPSResult['skillBreakdown'] = [];

  // 명중률 계산
  const hitChance = calculateHitChance(stats.accuracy, enemy.evasion);

  // 방어율 계산
  const armorMitigation = calculateArmorMitigation(enemy.def);

  for (const skill of skills) {
    if (skill.coefficient <= 0) continue;

    // 기본 피해 계산
    const baseDamage = calculateFinalDamage(
      stats.atk,
      stats.flatBonus,
      stats.additiveMod,
      stats.multiplicativeMod,
      skill.coefficient,
      armorMitigation
    );

    // 치명타 기대값 적용
    const expectedDamage = calculateCritExpectedDamage(baseDamage, stats.cri, stats.cdmg);

    // 쿨다운 (하드캡 적용)
    const cooldown = skill.cooldown
      ? calculateEffectiveCooldown(skill.cooldown, stats.cdr)
      : 1;

    // 사용 횟수
    const uses = Math.floor(duration / cooldown);

    // 명중률 적용한 총 피해
    const skillTotalDamage = expectedDamage * uses * hitChance;

    totalDamage += skillTotalDamage;
    skillBreakdown.push({
      skillId: skill.id,
      skillName: skill.name,
      damage: Math.round(skillTotalDamage),
      expectedDamage: Math.round(expectedDamage),
      cooldown: Number(cooldown.toFixed(1)),
      uses,
    });
  }

  // 기본 공격 DPS 추가 (공격 속도 반영)
  const autoAttackCoef = 100; // 기본 공격은 100% 계수
  const autoAttackDamage = calculateFinalDamage(
    stats.atk,
    stats.flatBonus,
    stats.additiveMod,
    stats.multiplicativeMod,
    autoAttackCoef,
    armorMitigation
  );
  const autoAttackExpected = calculateCritExpectedDamage(autoAttackDamage, stats.cri, stats.cdmg);
  const autoAttackDps = autoAttackExpected * stats.atkSpeed * hitChance;

  // 스킬 DPS
  const skillDps = totalDamage / duration;

  // 총 DPS (기본 공격 + 스킬)
  const totalDps = autoAttackDps + skillDps;

  return {
    totalDamage: Math.round(totalDamage + autoAttackDps * duration),
    totalTime: duration,
    dps: Math.round(totalDps),
    expectedDps: Math.round(totalDps),
    hitChance: hitChance * 100,
    skillBreakdown,
  };
}

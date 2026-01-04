import type { CharacterStats, EnemyStats, Skill, DamageResult, DPSResult } from '@shared/types';

export function calculateDefReduction(enemyDef: number, armorBreak = 0): number {
  const effectiveDef = enemyDef * (1 - armorBreak / 100);
  return 1 - effectiveDef / (effectiveDef + 100);
}

export function calculateBaseDamage(
  atk: number,
  coefficient: number,
  enemyDef: number,
  armorBreak = 0
): number {
  const defReduction = calculateDefReduction(enemyDef, armorBreak);
  return atk * (coefficient / 100) * defReduction;
}

export function calculateCritDamage(baseDamage: number, cdmg: number): number {
  return baseDamage * (cdmg / 100);
}

export function calculateExpectedDamage(
  baseDamage: number,
  critDamage: number,
  critRate: number
): number {
  const critChance = Math.min(critRate, 100) / 100;
  return baseDamage * (1 - critChance) + critDamage * critChance;
}

export function calculateSkillDamage(
  skill: Skill,
  stats: CharacterStats,
  enemy: EnemyStats
): DamageResult[] {
  const results: DamageResult[] = [];
  let effectiveAtk = stats.atk;

  // 빈사 광전사 보너스
  if (skill.atkBonus) {
    effectiveAtk *= 1 + skill.atkBonus / 100;
  }

  // 기본 피해 계산
  if (skill.coefficient > 0) {
    const armorBreak = skill.armorBreak || 0;
    const baseDamage = calculateBaseDamage(effectiveAtk, skill.coefficient, enemy.def, armorBreak);
    const critDamage = calculateCritDamage(baseDamage, stats.cdmg);
    const expectedDmg = calculateExpectedDamage(baseDamage, critDamage, stats.cri);

    results.push({
      label: '기본 피해',
      value: Math.round(baseDamage),
      highlight: true,
      breakdown: [
        { label: 'ATK', value: Math.round(effectiveAtk) },
        { label: '스킬 계수', value: `${skill.coefficient}%` },
        { label: '적 DEF', value: enemy.def },
        { label: '방어 감소', value: `${Math.round(calculateDefReduction(enemy.def, armorBreak) * 100)}%` },
        ...(armorBreak > 0 ? [{ label: '방어 파괴', value: `${armorBreak}%` }] : []),
      ],
    });

    results.push({
      label: '치명타 피해',
      value: Math.round(critDamage),
      isCrit: true,
      breakdown: [
        { label: '기본 피해', value: Math.round(baseDamage) },
        { label: 'CDMG', value: `${stats.cdmg}%` },
      ],
    });

    results.push({
      label: '기대 피해',
      value: Math.round(expectedDmg),
      breakdown: [
        { label: '치명타 확률', value: `${stats.cri}%` },
        { label: '기본 피해', value: Math.round(baseDamage) },
        { label: '치명타 피해', value: Math.round(critDamage) },
      ],
    });
  }

  // 표식 피해
  if (skill.special === 'mark' && skill.maxStacks) {
    const markDamage = effectiveAtk * (skill.maxStacks * skill.coefficient / 100);
    const defReduction = calculateDefReduction(enemy.def);
    const finalMarkDamage = markDamage * defReduction;

    results.push({
      label: `표식 폭발 (${skill.maxStacks}스택)`,
      value: Math.round(finalMarkDamage),
      breakdown: [
        { label: '스택', value: skill.maxStacks },
        { label: '스택당 피해', value: `${skill.coefficient}% ATK` },
        { label: '총 계수', value: `${skill.maxStacks * skill.coefficient}%` },
      ],
    });
  }

  // 처형 피해
  if (skill.special === 'execute' && skill.hpPercent) {
    const executeDamage = enemy.hp * (skill.hpPercent / 100);

    results.push({
      label: '처형 피해',
      value: Math.round(executeDamage),
      breakdown: [
        { label: '적 최대 HP', value: enemy.hp },
        { label: '처형 계수', value: `${skill.hpPercent}%` },
      ],
    });
  }

  // 도미노 폭발
  if (skill.special === 'domino' && skill.hpPercent) {
    const dominoDamage = enemy.hp * (skill.hpPercent / 100);

    results.push({
      label: '도미노 폭발',
      value: Math.round(dominoDamage),
      breakdown: [
        { label: '적 최대 HP', value: enemy.hp },
        { label: '폭발 계수', value: `${skill.hpPercent}%` },
        { label: '최대 연쇄', value: '3단계' },
      ],
    });
  }

  // 연쇄 피해
  if (skill.chainDamage) {
    const chainResults = skill.chainDamage.map((coef, i) => {
      const damage = calculateBaseDamage(effectiveAtk, coef, enemy.def);
      return { hit: i + 1, coef, damage: Math.round(damage) };
    });

    const totalChainDamage = chainResults.reduce((sum, r) => sum + r.damage, 0);

    results.push({
      label: `연쇄 피해 (${skill.chainDamage.length}회)`,
      value: totalChainDamage,
      breakdown: chainResults.map(r => ({
        label: `${r.hit}타 (${r.coef}%)`,
        value: r.damage,
      })),
    });
  }

  // 쿨다운 계산
  if (skill.cooldown) {
    const reducedCooldown = skill.cooldown * (1 - stats.cdr / 100);
    results.push({
      label: '쿨다운',
      value: `${reducedCooldown.toFixed(1)}초`,
      isInfo: true,
      breakdown: [
        { label: '기본 쿨다운', value: `${skill.cooldown}초` },
        { label: 'CDR', value: `${stats.cdr}%` },
      ],
    });
  }

  // 흡혈량
  if (stats.vamp > 0 && results.length > 0 && typeof results[0].value === 'number') {
    let vampRate = stats.vamp;
    if (skill.special === 'vampire' && skill.vampBonus) {
      vampRate += skill.vampBonus;
    }

    const vampHeal = (results[0].value as number) * (vampRate / 100);
    results.push({
      label: '흡혈량',
      value: Math.round(vampHeal),
      isInfo: true,
      breakdown: [
        { label: '피해량', value: results[0].value },
        { label: '흡혈률', value: `${vampRate}%` },
      ],
    });
  }

  return results;
}

export function calculateDPS(
  skills: Skill[],
  stats: CharacterStats,
  enemy: EnemyStats,
  duration: number = 60
): DPSResult {
  let totalDamage = 0;
  const skillBreakdown: DPSResult['skillBreakdown'] = [];

  for (const skill of skills) {
    if (skill.coefficient <= 0 && !skill.chainDamage) continue;

    const results = calculateSkillDamage(skill, stats, enemy);
    const mainDamage = results.find(r => r.highlight || r.label.includes('연쇄'));

    if (!mainDamage || typeof mainDamage.value !== 'number') continue;

    const cooldown = skill.cooldown ? skill.cooldown * (1 - stats.cdr / 100) : 1;
    const uses = Math.floor(duration / cooldown);
    const expectedDmg = calculateExpectedDamage(
      mainDamage.value,
      mainDamage.value * (stats.cdmg / 100),
      stats.cri
    );
    const skillTotalDamage = expectedDmg * uses;

    totalDamage += skillTotalDamage;
    skillBreakdown.push({
      skillId: skill.id,
      skillName: skill.name,
      damage: Math.round(skillTotalDamage),
      cooldown: Number(cooldown.toFixed(1)),
      uses,
    });
  }

  return {
    totalDamage: Math.round(totalDamage),
    totalTime: duration,
    dps: Math.round(totalDamage / duration),
    skillBreakdown,
  };
}

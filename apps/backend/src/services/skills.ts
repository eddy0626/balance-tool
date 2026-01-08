import { prisma } from '../utils/db';
import { notFound } from '../utils/errors';

interface GradeEffect {
  name: string;
  description: string;
  type: 'buff' | 'damage' | 'cc' | 'utility';
}

interface UniqueEffects {
  rangeMultiplier?: number;
  followPlayer?: boolean;
  burnDuration?: number;
  burnDamageRatio?: number;
}

interface LegendaryEffects {
  pullEffect?: boolean;
  pullForce?: number;
  finalExplosion?: boolean;
  explosionDamageRatio?: number;
  finalJudgment?: boolean;
  secondExplosionDelay?: number;
  secondExplosionRatio?: number;
}

interface SkillInput {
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
  // 등급 시스템 필드
  slot?: string | null;
  currentGrade?: string;
  radius?: number | null;
  duration?: number | null;
  uniqueEffect?: GradeEffect | null;
  legendaryEffect?: GradeEffect | null;
  uniqueEffects?: UniqueEffects | null;
  legendaryEffects?: LegendaryEffects | null;
}

function formatSkill(skill: {
  id: string;
  skillId: string;
  name: string;
  type: string;
  category: string;
  desc: string;
  coefficient: number;
  cooldown: number | null;
  special: string | null;
  chainDamage: string | null;
  maxStacks: number | null;
  hpPercent: number | null;
  armorBreak: number | null;
  atkBonus: number | null;
  vampBonus: number | null;
  slot: string | null;
  currentGrade: string;
  radius: number | null;
  duration: number | null;
  uniqueEffect: string | null;
  legendaryEffect: string | null;
  uniqueEffects: string | null;
  legendaryEffects: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: skill.skillId,
    dbId: skill.id,
    name: skill.name,
    type: skill.type,
    category: skill.category,
    desc: skill.desc,
    coefficient: skill.coefficient,
    cooldown: skill.cooldown,
    special: skill.special,
    chainDamage: skill.chainDamage ? JSON.parse(skill.chainDamage) : null,
    maxStacks: skill.maxStacks,
    hpPercent: skill.hpPercent,
    armorBreak: skill.armorBreak,
    atkBonus: skill.atkBonus,
    vampBonus: skill.vampBonus,
    // 등급 시스템 필드
    slot: skill.slot,
    currentGrade: skill.currentGrade,
    radius: skill.radius,
    duration: skill.duration,
    uniqueEffect: skill.uniqueEffect ? JSON.parse(skill.uniqueEffect) : null,
    legendaryEffect: skill.legendaryEffect ? JSON.parse(skill.legendaryEffect) : null,
    uniqueEffects: skill.uniqueEffects ? JSON.parse(skill.uniqueEffects) : null,
    legendaryEffects: skill.legendaryEffects ? JSON.parse(skill.legendaryEffects) : null,
    createdAt: skill.createdAt,
    updatedAt: skill.updatedAt,
  };
}

export async function getAllSkills() {
  const skills = await prisma.skill.findMany({
    orderBy: [{ category: 'asc' }, { skillId: 'asc' }],
  });
  return skills.map(formatSkill);
}

export async function getSkillById(id: string) {
  const skill = await prisma.skill.findFirst({
    where: {
      OR: [{ id }, { skillId: id }],
    },
  });
  if (!skill) throw notFound('Skill');
  return formatSkill(skill);
}

export async function getSkillsByCategory(category: string) {
  const skills = await prisma.skill.findMany({
    where: { category: category.toUpperCase() },
    orderBy: { skillId: 'asc' },
  });
  return skills.map(formatSkill);
}

export async function createSkill(input: SkillInput) {
  const skill = await prisma.skill.create({
    data: {
      skillId: input.skillId,
      name: input.name,
      type: input.type,
      category: input.category.toUpperCase(),
      desc: input.desc,
      coefficient: input.coefficient,
      cooldown: input.cooldown ?? null,
      special: input.special ?? null,
      chainDamage: input.chainDamage ? JSON.stringify(input.chainDamage) : null,
      maxStacks: input.maxStacks ?? null,
      hpPercent: input.hpPercent ?? null,
      armorBreak: input.armorBreak ?? null,
      atkBonus: input.atkBonus ?? null,
      vampBonus: input.vampBonus ?? null,
      // 등급 시스템 필드
      slot: input.slot ?? null,
      currentGrade: input.currentGrade ?? 'Normal',
      radius: input.radius ?? null,
      duration: input.duration ?? null,
      uniqueEffect: input.uniqueEffect ? JSON.stringify(input.uniqueEffect) : null,
      legendaryEffect: input.legendaryEffect ? JSON.stringify(input.legendaryEffect) : null,
      uniqueEffects: input.uniqueEffects ? JSON.stringify(input.uniqueEffects) : null,
      legendaryEffects: input.legendaryEffects ? JSON.stringify(input.legendaryEffects) : null,
    },
  });
  return formatSkill(skill);
}

export async function updateSkill(id: string, input: Partial<SkillInput>) {
  const existing = await prisma.skill.findFirst({
    where: {
      OR: [{ id }, { skillId: id }],
    },
  });
  if (!existing) throw notFound('Skill');

  const skill = await prisma.skill.update({
    where: { id: existing.id },
    data: {
      ...(input.name && { name: input.name }),
      ...(input.type && { type: input.type }),
      ...(input.category && { category: input.category.toUpperCase() }),
      ...(input.desc && { desc: input.desc }),
      ...(input.coefficient !== undefined && { coefficient: input.coefficient }),
      ...(input.cooldown !== undefined && { cooldown: input.cooldown }),
      ...(input.special !== undefined && { special: input.special }),
      ...(input.chainDamage !== undefined && {
        chainDamage: input.chainDamage ? JSON.stringify(input.chainDamage) : null,
      }),
      ...(input.maxStacks !== undefined && { maxStacks: input.maxStacks }),
      ...(input.hpPercent !== undefined && { hpPercent: input.hpPercent }),
      ...(input.armorBreak !== undefined && { armorBreak: input.armorBreak }),
      ...(input.atkBonus !== undefined && { atkBonus: input.atkBonus }),
      ...(input.vampBonus !== undefined && { vampBonus: input.vampBonus }),
      // 등급 시스템 필드
      ...(input.slot !== undefined && { slot: input.slot }),
      ...(input.currentGrade !== undefined && { currentGrade: input.currentGrade }),
      ...(input.radius !== undefined && { radius: input.radius }),
      ...(input.duration !== undefined && { duration: input.duration }),
      ...(input.uniqueEffect !== undefined && {
        uniqueEffect: input.uniqueEffect ? JSON.stringify(input.uniqueEffect) : null,
      }),
      ...(input.legendaryEffect !== undefined && {
        legendaryEffect: input.legendaryEffect ? JSON.stringify(input.legendaryEffect) : null,
      }),
      ...(input.uniqueEffects !== undefined && {
        uniqueEffects: input.uniqueEffects ? JSON.stringify(input.uniqueEffects) : null,
      }),
      ...(input.legendaryEffects !== undefined && {
        legendaryEffects: input.legendaryEffects ? JSON.stringify(input.legendaryEffects) : null,
      }),
    },
  });
  return formatSkill(skill);
}

// 등급별 스킬 조회
export async function getSkillsByGrade(grade: string) {
  const skills = await prisma.skill.findMany({
    where: { currentGrade: grade },
    orderBy: [{ slot: 'asc' }, { skillId: 'asc' }],
  });
  return skills.map(formatSkill);
}

// 슬롯별 스킬 조회
export async function getSkillsBySlot(slot: string) {
  const skills = await prisma.skill.findMany({
    where: { slot: slot.toUpperCase() },
    orderBy: { currentGrade: 'asc' },
  });
  return skills.map(formatSkill);
}

export async function deleteSkill(id: string) {
  const existing = await prisma.skill.findFirst({
    where: {
      OR: [{ id }, { skillId: id }],
    },
  });
  if (!existing) throw notFound('Skill');

  await prisma.skill.delete({
    where: { id: existing.id },
  });
  return { success: true };
}

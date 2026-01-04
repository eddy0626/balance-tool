import { prisma } from '../utils/db';
import { notFound } from '../utils/errors';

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
    },
  });
  return formatSkill(skill);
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

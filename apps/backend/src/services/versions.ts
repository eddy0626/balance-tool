import { prisma } from '../utils/db';
import { notFound } from '../utils/errors';

interface VersionInput {
  version: string;
  changelog?: string;
}

function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

// Get all unique versions
export async function getAllVersions() {
  const versions = await prisma.skillVersion.findMany({
    select: {
      version: true,
      changelog: true,
      createdAt: true,
    },
    distinct: ['version'],
    orderBy: { createdAt: 'desc' },
  });

  // Count skills per version
  const versionCounts = await Promise.all(
    versions.map(async (v) => {
      const count = await prisma.skillVersion.count({
        where: { version: v.version },
      });
      return {
        id: v.version,
        version: v.version,
        changelog: v.changelog,
        createdAt: v.createdAt.toISOString(),
        skillCount: count,
      };
    })
  );

  return versionCounts;
}

// Get all skills for a specific version
export async function getVersionSkills(version: string) {
  const versionData = await prisma.skillVersion.findMany({
    where: { version },
    include: { skill: true },
  });

  if (versionData.length === 0) {
    throw notFound('Version');
  }

  const skills = versionData.map((v) => ({
    id: v.skill.skillId,
    dbId: v.skill.id,
    name: v.skill.name,
    type: v.skill.type,
    category: v.skill.category,
    desc: v.skill.desc,
    coefficient: v.skill.coefficient,
    cooldown: v.skill.cooldown,
    special: v.skill.special,
    chainDamage: v.skill.chainDamage ? safeJsonParse(v.skill.chainDamage, null) : null,
    maxStacks: v.skill.maxStacks,
    hpPercent: v.skill.hpPercent,
    armorBreak: v.skill.armorBreak,
    atkBonus: v.skill.atkBonus,
    vampBonus: v.skill.vampBonus,
    // Include version-specific snapshot
    versionData: safeJsonParse(v.dataJson, null),
  }));

  return {
    version,
    skills,
    changelog: versionData[0]?.changelog ?? null,
    createdAt: versionData[0]?.createdAt.toISOString() ?? null,
  };
}

// Create a new version snapshot of all current skills
export async function createVersion(input: VersionInput) {
  // Check if version already exists
  const existing = await prisma.skillVersion.findFirst({
    where: { version: input.version },
  });

  if (existing) {
    throw new Error('Version already exists');
  }

  // Get all current skills
  const skills = await prisma.skill.findMany();

  // Create version entries for each skill
  const versionEntries = await prisma.$transaction(
    skills.map((skill) =>
      prisma.skillVersion.create({
        data: {
          version: input.version,
          skillId: skill.id,
          dataJson: JSON.stringify({
            skillId: skill.skillId,
            name: skill.name,
            type: skill.type,
            category: skill.category,
            desc: skill.desc,
            coefficient: skill.coefficient,
            cooldown: skill.cooldown,
            special: skill.special,
            chainDamage: skill.chainDamage,
            maxStacks: skill.maxStacks,
            hpPercent: skill.hpPercent,
            armorBreak: skill.armorBreak,
            atkBonus: skill.atkBonus,
            vampBonus: skill.vampBonus,
          }),
          changelog: input.changelog ?? null,
        },
      })
    )
  );

  return {
    id: input.version,
    version: input.version,
    changelog: input.changelog ?? null,
    createdAt: versionEntries[0]?.createdAt.toISOString() ?? new Date().toISOString(),
    skillCount: versionEntries.length,
  };
}

import { prisma } from '../utils/db';
import { notFound } from '../utils/errors';

// Full CharacterStats interface matching shared/types
interface CharacterStats {
  hp: number;
  atk: number;
  def: number;
  cri: number;
  cdmg: number;
  cdr: number;
  spd: number;
  vamp: number;
}

interface BuildInput {
  name: string;
  stats: CharacterStats;
  selectedSkills: string[];
}

interface BuildRecord {
  id: string;
  name: string;
  statsJson: string;
  selectedSkills: string;
  createdAt: Date;
  updatedAt: Date;
}

function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch {
    console.error('Failed to parse JSON:', json);
    return fallback;
  }
}

const defaultStats: CharacterStats = {
  hp: 1000,
  atk: 100,
  def: 50,
  cri: 0,
  cdmg: 150,
  cdr: 0,
  spd: 100,
  vamp: 0,
};

function formatBuild(build: BuildRecord) {
  const stats = safeJsonParse<CharacterStats>(build.statsJson, defaultStats);
  const selectedSkills = safeJsonParse<string[]>(build.selectedSkills, []);

  return {
    id: build.id,
    name: build.name,
    stats,
    selectedSkills,
    createdAt: build.createdAt.toISOString(),
    updatedAt: build.updatedAt.toISOString(),
  };
}

export async function getAllBuilds() {
  const builds = await prisma.build.findMany({
    orderBy: { updatedAt: 'desc' },
  });
  return builds.map(formatBuild);
}

export async function getBuildById(id: string) {
  const build = await prisma.build.findUnique({
    where: { id },
  });
  if (!build) throw notFound('Build');
  return formatBuild(build);
}

export async function createBuild(input: BuildInput) {
  // Validate stats - ensure all required fields are present
  const stats: CharacterStats = {
    hp: input.stats.hp ?? defaultStats.hp,
    atk: input.stats.atk ?? defaultStats.atk,
    def: input.stats.def ?? defaultStats.def,
    cri: input.stats.cri ?? defaultStats.cri,
    cdmg: input.stats.cdmg ?? defaultStats.cdmg,
    cdr: input.stats.cdr ?? defaultStats.cdr,
    spd: input.stats.spd ?? defaultStats.spd,
    vamp: input.stats.vamp ?? defaultStats.vamp,
  };

  const build = await prisma.build.create({
    data: {
      name: input.name,
      statsJson: JSON.stringify(stats),
      selectedSkills: JSON.stringify(input.selectedSkills || []),
    },
  });
  return formatBuild(build);
}

export async function updateBuild(id: string, input: Partial<BuildInput>) {
  const existing = await prisma.build.findUnique({
    where: { id },
  });
  if (!existing) throw notFound('Build');

  const currentStats = safeJsonParse<CharacterStats>(existing.statsJson, defaultStats);
  const currentSkills = safeJsonParse<string[]>(existing.selectedSkills, []);

  const build = await prisma.build.update({
    where: { id },
    data: {
      ...(input.name && { name: input.name }),
      ...(input.stats && {
        statsJson: JSON.stringify({
          ...currentStats,
          ...input.stats,
        }),
      }),
      ...(input.selectedSkills && {
        selectedSkills: JSON.stringify(input.selectedSkills),
      }),
    },
  });
  return formatBuild(build);
}

export async function deleteBuild(id: string) {
  const existing = await prisma.build.findUnique({
    where: { id },
  });
  if (!existing) throw notFound('Build');

  await prisma.build.delete({
    where: { id },
  });
  return { success: true };
}

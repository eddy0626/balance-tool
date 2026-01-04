import { prisma } from '../utils/db';
import { notFound } from '../utils/errors';

interface SimulationInput {
  buildId?: string | null;
  stats: {
    hp: number;
    atk: number;
    def: number;
    cri: number;
    cdmg: number;
    cdr: number;
    spd: number;
    vamp: number;
  };
  enemy: {
    hp: number;
    def: number;
    type: string;
  };
  skillIds: string[];
  result: {
    totalDamage: number;
    dps: number;
  };
}

function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

interface SimulationRecord {
  id: string;
  buildId: string | null;
  statsJson: string;
  enemyJson: string;
  skillIds: string;
  resultJson: string;
  createdAt: Date;
}

function formatSimulation(sim: SimulationRecord) {
  return {
    id: sim.id,
    buildId: sim.buildId,
    stats: safeJsonParse(sim.statsJson, {}),
    enemy: safeJsonParse(sim.enemyJson, {}),
    skillIds: safeJsonParse(sim.skillIds, []),
    result: safeJsonParse(sim.resultJson, { totalDamage: 0, dps: 0 }),
    createdAt: sim.createdAt.toISOString(),
  };
}

// Get all simulations (recent first, limited)
export async function getAllSimulations(limit = 50) {
  const simulations = await prisma.simulation.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return simulations.map(formatSimulation);
}

// Get simulation by ID
export async function getSimulationById(id: string) {
  const simulation = await prisma.simulation.findUnique({
    where: { id },
  });

  if (!simulation) {
    throw notFound('Simulation');
  }

  return formatSimulation(simulation);
}

// Create a new simulation result
export async function createSimulation(input: SimulationInput) {
  const simulation = await prisma.simulation.create({
    data: {
      buildId: input.buildId ?? null,
      statsJson: JSON.stringify(input.stats),
      enemyJson: JSON.stringify(input.enemy),
      skillIds: JSON.stringify(input.skillIds),
      resultJson: JSON.stringify(input.result),
    },
  });

  return formatSimulation(simulation);
}

// Get simulations by build ID
export async function getSimulationsByBuild(buildId: string) {
  const simulations = await prisma.simulation.findMany({
    where: { buildId },
    orderBy: { createdAt: 'desc' },
  });

  return simulations.map(formatSimulation);
}

// Delete old simulations (cleanup)
export async function deleteOldSimulations(olderThanDays: number = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

  const result = await prisma.simulation.deleteMany({
    where: {
      createdAt: {
        lt: cutoffDate,
      },
    },
  });

  return { deleted: result.count };
}

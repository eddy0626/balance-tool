import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { AppError, ErrorCodes } from './errors';

// ===== Skill Schemas =====
export const SkillCategorySchema = z.enum(['A', 'B', 'C', 'D', 'E']);
export const SkillTypeSchema = z.enum(['passive', 'active']);
export const SpecialTypeSchema = z.enum([
  'perfectDodge',
  'cooldownRecovery',
  'airTime',
  'freeze',
  'debuff',
  'mark',
  'domino',
  'execute',
  'storedDamage',
  'berserk',
  'vampire',
]);

// 등급 시스템 스키마
export const SkillGradeSchema = z.enum(['Normal', 'Rare', 'Unique', 'Legendary']);
export const SkillSlotSchema = z.enum(['Q', 'E', 'R']);

export const GradeEffectSchema = z.object({
  name: z.string().min(1).max(50),
  description: z.string().min(1).max(200),
  type: z.enum(['buff', 'damage', 'cc', 'utility']),
});

export const UniqueEffectsSchema = z.object({
  rangeMultiplier: z.number().min(1).max(5).optional(),
  followPlayer: z.boolean().optional(),
  burnDuration: z.number().min(0).max(30).optional(),
  burnDamageRatio: z.number().min(0).max(2).optional(),
});

export const LegendaryEffectsSchema = z.object({
  pullEffect: z.boolean().optional(),
  pullForce: z.number().min(0).max(100).optional(),
  finalExplosion: z.boolean().optional(),
  explosionDamageRatio: z.number().min(0).max(5).optional(),
  finalJudgment: z.boolean().optional(),
  secondExplosionDelay: z.number().min(0).max(10).optional(),
  secondExplosionRatio: z.number().min(0).max(3).optional(),
});

export const CreateSkillSchema = z.object({
  skillId: z.string().min(1).max(10),
  name: z.string().min(1).max(50),
  type: SkillTypeSchema,
  category: SkillCategorySchema,
  desc: z.string().min(1).max(500),
  coefficient: z.number().int().min(0).max(1000),
  cooldown: z.number().int().min(0).max(300).nullable().optional(),
  special: SpecialTypeSchema.nullable().optional(),
  chainDamage: z.array(z.number().int().min(0).max(200)).max(10).nullable().optional(),
  maxStacks: z.number().int().min(1).max(100).nullable().optional(),
  hpPercent: z.number().int().min(0).max(100).nullable().optional(),
  armorBreak: z.number().int().min(0).max(100).nullable().optional(),
  atkBonus: z.number().int().min(0).max(500).nullable().optional(),
  vampBonus: z.number().int().min(0).max(100).nullable().optional(),
  // 등급 시스템 필드
  slot: SkillSlotSchema.nullable().optional(),
  currentGrade: SkillGradeSchema.optional(),
  radius: z.number().min(0).max(100).nullable().optional(),
  duration: z.number().min(0).max(60).nullable().optional(),
  uniqueEffect: GradeEffectSchema.nullable().optional(),
  legendaryEffect: GradeEffectSchema.nullable().optional(),
  uniqueEffects: UniqueEffectsSchema.nullable().optional(),
  legendaryEffects: LegendaryEffectsSchema.nullable().optional(),
});

export const UpdateSkillSchema = CreateSkillSchema.partial();

// ===== Build Schemas =====
export const CharacterStatsSchema = z.object({
  hp: z.number().int().min(1).max(100000),
  atk: z.number().int().min(1).max(100000),
  def: z.number().int().min(0).max(100000),
  cri: z.number().min(0).max(100),
  cdmg: z.number().min(100).max(500),
  cdr: z.number().min(0).max(100),
  spd: z.number().int().min(1).max(1000),
  vamp: z.number().min(0).max(100),
});

export const CreateBuildSchema = z.object({
  name: z.string().min(1).max(50).trim(),
  stats: CharacterStatsSchema,
  selectedSkills: z.array(z.string().max(10)).max(20),
});

export const UpdateBuildSchema = CreateBuildSchema.partial();

// ===== Version Schemas =====
export const CreateVersionSchema = z.object({
  version: z.string().regex(/^v\d+\.\d+(\.\d+)?$/, 'Version must be like v1.0 or v1.0.0'),
  changelog: z.string().max(1000).optional(),
});

// ===== Simulation Schemas =====
export const EnemyStatsSchema = z.object({
  hp: z.number().int().min(1).max(10000000),
  def: z.number().int().min(0).max(100000),
  type: z.enum(['normal', 'elite', 'boss']),
});

export const CreateSimulationSchema = z.object({
  buildId: z.string().uuid().nullable().optional(),
  stats: CharacterStatsSchema,
  enemy: EnemyStatsSchema,
  skillIds: z.array(z.string().max(10)).max(20),
  result: z.object({
    totalDamage: z.number().min(0),
    dps: z.number().min(0),
  }),
});

// ===== Validation Middleware =====
export function validate<T extends z.ZodType>(schema: T) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = schema.safeParse(req.body);

      if (!result.success) {
        const issues = result.error.issues;
        const details = issues.map((e) => ({
          path: e.path.join('.'),
          message: e.message,
        }));

        return res.status(400).json({
          code: ErrorCodes.BAD_REQUEST,
          message: 'Validation failed',
          details: { errors: details },
        });
      }

      req.body = result.data;
      next();
    } catch (err) {
      console.error('Validation middleware error:', err);
      return res.status(400).json({
        code: ErrorCodes.BAD_REQUEST,
        message: 'Invalid request body',
      });
    }
  };
}

// ===== Param Validators =====
export const IdParamSchema = z.object({
  id: z.string().min(1),
});

export const CategoryParamSchema = z.object({
  category: SkillCategorySchema,
});

export const VersionParamSchema = z.object({
  version: z.string().regex(/^v\d+\.\d+(\.\d+)?$/),
});

export function validateParams<T extends z.ZodType>(schema: T) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = schema.safeParse(req.params);

      if (!result.success) {
        const issues = result.error.issues;
        const details = issues.map((e) => ({
          path: e.path.join('.'),
          message: e.message,
        }));

        return res.status(400).json({
          code: ErrorCodes.BAD_REQUEST,
          message: 'Invalid URL parameter',
          details: { errors: details },
        });
      }

      next();
    } catch (err) {
      console.error('Param validation error:', err);
      return res.status(400).json({
        code: ErrorCodes.BAD_REQUEST,
        message: 'Invalid URL parameter',
      });
    }
  };
}

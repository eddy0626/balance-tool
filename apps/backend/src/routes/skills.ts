import { Router } from 'express';
import * as skillsService from '../services/skills';
import {
  validate,
  validateParams,
  CreateSkillSchema,
  UpdateSkillSchema,
  IdParamSchema,
  CategoryParamSchema,
} from '../utils/validation';

const router = Router();

// GET /api/skills - 모든 스킬 조회
router.get('/', async (req, res, next) => {
  try {
    const skills = await skillsService.getAllSkills();
    res.json(skills);
  } catch (error) {
    next(error);
  }
});

// GET /api/skills/category/:category - 카테고리별 스킬 조회
router.get(
  '/category/:category',
  validateParams(CategoryParamSchema),
  async (req, res, next) => {
    try {
      const { category } = req.params;
      const skills = await skillsService.getSkillsByCategory(category);
      res.json(skills);
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/skills/grade/:grade - 등급별 스킬 조회
router.get('/grade/:grade', async (req, res, next) => {
  try {
    const { grade } = req.params;
    const skills = await skillsService.getSkillsByGrade(grade);
    res.json(skills);
  } catch (error) {
    next(error);
  }
});

// GET /api/skills/slot/:slot - 슬롯별 스킬 조회
router.get('/slot/:slot', async (req, res, next) => {
  try {
    const { slot } = req.params;
    const skills = await skillsService.getSkillsBySlot(slot);
    res.json(skills);
  } catch (error) {
    next(error);
  }
});

// GET /api/skills/:id - 특정 스킬 조회
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const skill = await skillsService.getSkillById(id);
    res.json(skill);
  } catch (error) {
    next(error);
  }
});

// POST /api/skills - 스킬 추가 (validated)
router.post('/', validate(CreateSkillSchema), async (req, res, next) => {
  try {
    const skill = await skillsService.createSkill(req.body);
    res.status(201).json(skill);
  } catch (error) {
    next(error);
  }
});

// PUT /api/skills/:id - 스킬 수정 (validated)
router.put('/:id', validate(UpdateSkillSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const skill = await skillsService.updateSkill(id, req.body);
    res.json(skill);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/skills/:id - 스킬 삭제
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await skillsService.deleteSkill(id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;

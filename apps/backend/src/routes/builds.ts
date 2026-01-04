import { Router } from 'express';
import * as buildsService from '../services/builds';
import {
  validate,
  CreateBuildSchema,
  UpdateBuildSchema,
} from '../utils/validation';

const router = Router();

// GET /api/builds - 모든 빌드 조회
router.get('/', async (req, res, next) => {
  try {
    const builds = await buildsService.getAllBuilds();
    res.json(builds);
  } catch (error) {
    next(error);
  }
});

// GET /api/builds/:id - 특정 빌드 조회
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const build = await buildsService.getBuildById(id);
    res.json(build);
  } catch (error) {
    next(error);
  }
});

// POST /api/builds - 빌드 저장 (validated)
router.post('/', validate(CreateBuildSchema), async (req, res, next) => {
  try {
    const build = await buildsService.createBuild(req.body);
    res.status(201).json(build);
  } catch (error) {
    next(error);
  }
});

// PUT /api/builds/:id - 빌드 수정 (validated)
router.put('/:id', validate(UpdateBuildSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const build = await buildsService.updateBuild(id, req.body);
    res.json(build);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/builds/:id - 빌드 삭제
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await buildsService.deleteBuild(id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;

import { Router } from 'express';
import * as versionsService from '../services/versions';
import { validate, CreateVersionSchema } from '../utils/validation';

const router = Router();

// GET /api/versions - 모든 버전 조회
router.get('/', async (req, res, next) => {
  try {
    const versions = await versionsService.getAllVersions();
    res.json(versions);
  } catch (error) {
    next(error);
  }
});

// GET /api/versions/:version - 특정 버전의 스킬 데이터
router.get('/:version', async (req, res, next) => {
  try {
    const { version } = req.params;
    const data = await versionsService.getVersionSkills(version);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

// POST /api/versions - 새 버전 생성 (스냅샷)
router.post('/', validate(CreateVersionSchema), async (req, res, next) => {
  try {
    const version = await versionsService.createVersion(req.body);
    res.status(201).json(version);
  } catch (error) {
    next(error);
  }
});

export default router;

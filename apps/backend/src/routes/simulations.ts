import { Router } from 'express';
import * as simulationsService from '../services/simulations';
import { validate, CreateSimulationSchema } from '../utils/validation';

const router = Router();

// GET /api/simulations - 시뮬레이션 히스토리 (최근 50개)
router.get('/', async (req, res, next) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
    const simulations = await simulationsService.getAllSimulations(
      Math.min(limit, 100)
    );
    res.json(simulations);
  } catch (error) {
    next(error);
  }
});

// GET /api/simulations/:id - 특정 시뮬레이션 조회
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const simulation = await simulationsService.getSimulationById(id);
    res.json(simulation);
  } catch (error) {
    next(error);
  }
});

// GET /api/simulations/build/:buildId - 빌드별 시뮬레이션 조회
router.get('/build/:buildId', async (req, res, next) => {
  try {
    const { buildId } = req.params;
    const simulations = await simulationsService.getSimulationsByBuild(buildId);
    res.json(simulations);
  } catch (error) {
    next(error);
  }
});

// POST /api/simulations - 시뮬레이션 결과 저장
router.post('/', validate(CreateSimulationSchema), async (req, res, next) => {
  try {
    const simulation = await simulationsService.createSimulation(req.body);
    res.status(201).json(simulation);
  } catch (error) {
    next(error);
  }
});

export default router;

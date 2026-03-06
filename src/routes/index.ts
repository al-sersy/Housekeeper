import { Router, Request, Response } from 'express';
import { RobotCleaningService } from '../services/robotCleaningService';
import { Database } from '../database';
import { CleaningRequest, ExecutionRecord } from '../types';
import { ROUTES } from './constants';

export function createRouter(
  robotService: RobotCleaningService,
  database: Database
): Router {
  const router = Router();

  router.post(ROUTES.ENTER_PATH, async (req: Request, res: Response) => {
    try {
      const cleaningRequest: CleaningRequest = req.body;
      
      const startTime = process.hrtime.bigint();
      
      const result = await robotService.calculateUniquePlacesCleaned(
        cleaningRequest.start,
        cleaningRequest.commands
      );
      
      const endTime = process.hrtime.bigint();
      const durationNs = endTime - startTime;
      const durationSeconds = Number(durationNs) / 1_000_000_000;
      
      const executionData = await database.insertExecution(
        cleaningRequest.commands.length,
        result,
        durationSeconds
      );
      
      const response: ExecutionRecord = {
        id: executionData.id,
        timestamp: executionData.timestamp.toISOString(),
        commands: cleaningRequest.commands.length,
        result: result,
        duration: durationSeconds,
      };
      
      res.status(200).json(response);
    } catch (error) {
      console.error('Error processing cleaning path:', error);
      res.status(500).json({ 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  return router;
}

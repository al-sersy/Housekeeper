import request from 'supertest';
import express, { Application } from 'express';
import { RobotCleaningService } from '../src/services/robotCleaningService';
import { createRouter } from '../src/routes';
import { Database } from '../src/database';

jest.mock('../src/database');

describe('API Routes', () => {
  let app: Application;
  let mockDatabase: jest.Mocked<Database>;

  beforeAll(async () => {
    mockDatabase = {
      initialize: jest.fn().mockResolvedValue(undefined),
      insertExecution: jest.fn().mockResolvedValue({
        id: 123,
        timestamp: new Date('2026-01-01T10:00:00Z'),
      }),
      healthCheck: jest.fn().mockResolvedValue(true),
      close: jest.fn().mockResolvedValue(undefined),
    } as any;

    const robotService = new RobotCleaningService();
    const router = createRouter(robotService, mockDatabase);
    
    app = express();
    app.use(express.json(), router);
    
    app.get('/health', async (req, res) => {
      const dbHealthy = await mockDatabase.healthCheck();
      res.status(dbHealthy ? 200 : 503).json({
        status: dbHealthy ? 'healthy' : 'unhealthy',
        database: dbHealthy ? 'connected' : 'disconnected',
      });
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const expectValidExecutionRecord = (response: request.Response, commands: number, result: number) => {
    expect(response.body).toMatchObject({
      id: expect.any(Number),
      timestamp: expect.any(String),
      commands,
      result,
      duration: expect.any(Number),
    });
    expect(response.body.duration).toBeGreaterThan(0);
  };

  describe('GET /health', () => {
    it('should return 200 and healthy status', async () => {
      const response = await request(app)
        .get('/health')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toEqual({
        status: 'healthy',
        database: 'connected',
      });
    });
    
    it('should return 503 and unhealthy status when database is down', async () => {
      mockDatabase.healthCheck.mockResolvedValueOnce(false);
      const response = await request(app)
        .get('/health')
        .expect('Content-Type', /json/)
        .expect(503);

      expect(response.body).toEqual({
        status: 'unhealthy',
        database: 'disconnected',
  });
});

  });
  

  describe('POST /housekeeper/enter-path', () => {
    it('should process valid cleaning request and return execution record', async () => {
      const cleaningRequest = {
        start: { x: 10, y: 22 },
        commands: [
          { direction: 'east', steps: 2 },
          { direction: 'north', steps: 1 },
        ],
      };

      const response = await request(app)
        .post('/housekeeper/enter-path')
        .send(cleaningRequest)
        .expect('Content-Type', /json/)
        .expect(200);

      expectValidExecutionRecord(response, 2, 4);
    });

    it('should handle starting position with no commands', async () => {
      const cleaningRequest = {
        start: { x: 0, y: 0 },
        commands: [],
      };

      const response = await request(app)
        .post('/housekeeper/enter-path')
        .send(cleaningRequest)
        .expect(200);

      expectValidExecutionRecord(response, 0, 1);
    });

    it('should handle complex path with overlapping positions', async () => {
      const cleaningRequest = {
        start: { x: 0, y: 0 },
        commands: [
          { direction: 'east', steps: 2 },
          { direction: 'west', steps: 2 },
        ],
      };

      const response = await request(app)
        .post('/housekeeper/enter-path')
        .send(cleaningRequest)
        .expect(200);

      expectValidExecutionRecord(response, 2, 3);
    });

    it('should handle negative coordinates', async () => {
      const cleaningRequest = {
        start: { x: -10, y: -10 },
        commands: [
          { direction: 'north', steps: 5 },
          { direction: 'east', steps: 5 },
        ],
      };

      const response = await request(app)
        .post('/housekeeper/enter-path')
        .send(cleaningRequest)
        .expect(200);

      expectValidExecutionRecord(response, 2, 11);
    });

    it('should handle all four directions', async () => {
      const cleaningRequest = {
        start: { x: 0, y: 0 },
        commands: [
          { direction: 'north', steps: 1 },
          { direction: 'east', steps: 1 },
          { direction: 'south', steps: 1 },
          { direction: 'west', steps: 1 },
        ],
      };

      const response = await request(app)
        .post('/housekeeper/enter-path')
        .send(cleaningRequest)
        .expect(200);

      expectValidExecutionRecord(response, 4, 4);
    });

    it('should handle large step counts', async () => {
      const cleaningRequest = {
        start: { x: 0, y: 0 },
        commands: [
          { direction: 'east', steps: 1000 },
        ],
      };

      const response = await request(app)
        .post('/housekeeper/enter-path')
        .send(cleaningRequest)
        .expect(200);

      expectValidExecutionRecord(response, 1, 1001);
    });

    it('should return 500 for invalid request body', async () => {
      const invalidRequest = {
        invalid: 'data',
      };

      const response = await request(app)
        .post('/housekeeper/enter-path')
        .send(invalidRequest)
        .expect(500);

      expect(response.body).toEqual({
        error: 'Internal server error',
        message: expect.any(String),
      });
    });

    it('should persist execution data to database', async () => {
      const cleaningRequest = {
        start: { x: 5, y: 5 },
        commands: [
          { direction: 'north', steps: 3 },
        ],
      };

      const response = await request(app)
        .post('/housekeeper/enter-path')
        .send(cleaningRequest)
        .expect(200);

      expect(response.body.id).toBe(123);
      expect(response.body.timestamp).toBe('2026-01-01T10:00:00.000Z');
      expect(mockDatabase.insertExecution).toHaveBeenCalledWith(
        1,
        4,
        expect.any(Number)
      );
    });

    it('should measure execution duration', async () => {
      const cleaningRequest = {
        start: { x: 0, y: 0 },
        commands: [
          { direction: 'east', steps: 1000 },
          { direction: 'north', steps: 1000 },
        ],
      };

      const response = await request(app)
        .post('/housekeeper/enter-path')
        .send(cleaningRequest)
        .expect(200);

      expect(response.body.duration).toBeGreaterThan(0);
      expect(typeof response.body.duration).toBe('number');
    });
  });
});

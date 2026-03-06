import { Database } from '../src/database';

jest.mock('pg', () => {
  const mockQuery = jest.fn();
  const mockRelease = jest.fn();
  const mockConnect = jest.fn(() => Promise.resolve({
    query: mockQuery,
    release: mockRelease,
  }));
  const mockOn = jest.fn();
  const mockEnd = jest.fn(() => Promise.resolve());

  return {
    Pool: jest.fn(() => ({
      connect: mockConnect,
      on: mockOn,
      end: mockEnd,
      query: mockQuery,
    })),
  };
});

describe('Database', () => {
  let database: Database;

  beforeEach(() => {
    jest.clearAllMocks();
    database = new Database();
  });

  afterEach(async () => {
    await database.close();
  });

  describe('constructor', () => {
    it('should create database instance', () => {
      expect(database).toBeInstanceOf(Database);
    });
  });

  describe('initialize', () => {
    it('should create executions table and index', async () => {
      const mockClient = {
        query: jest.fn().mockResolvedValue({}),
        release: jest.fn(),
      };

      const pg = require('pg');
      const mockPool = new pg.Pool();
      mockPool.connect = jest.fn().mockResolvedValue(mockClient);

      database = new Database();
      (database as any).pool = mockPool;

      await database.initialize();

      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining('CREATE TABLE IF NOT EXISTS executions')
      );
      expect(mockClient.query).toHaveBeenCalledWith(
      expect.stringContaining('CREATE INDEX IF NOT EXISTS idx_executions_timestamp')
    );
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe('insertExecution', () => {
    it('should insert execution record and return id and timestamp', async () => {
      const mockTimestamp = new Date();
      const mockClient = {
        query: jest.fn().mockResolvedValue({
          rows: [{ id: 123, timestamp: mockTimestamp }],
        }),
        release: jest.fn(),
      };

      const pg = require('pg');
      const mockPool = new pg.Pool();
      mockPool.connect = jest.fn().mockResolvedValue(mockClient);

      database = new Database();
      (database as any).pool = mockPool;

      const result = await database.insertExecution(5, 10, 0.001234);

      expect(result).toEqual({
        id: 123,
        timestamp: mockTimestamp,
      });
      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO executions'),
        [5, 10, 0.001234]
      );
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe('healthCheck', () => {
    it('should return true when database is healthy', async () => {
      const mockClient = {
        query: jest.fn().mockResolvedValue({}),
        release: jest.fn(),
      };

      const pg = require('pg');
      const mockPool = new pg.Pool();
      mockPool.connect = jest.fn().mockResolvedValue(mockClient);

      database = new Database();
      (database as any).pool = mockPool;

      const result = await database.healthCheck();

      expect(result).toBe(true);
      expect(mockClient.query).toHaveBeenCalledWith('SELECT 1');
      expect(mockClient.release).toHaveBeenCalled();
    });

    it('should return false when database connection fails', async () => {
      const pg = require('pg');
      const mockPool = new pg.Pool();
      mockPool.connect = jest.fn().mockRejectedValue(new Error('Connection failed'));

      database = new Database();
      (database as any).pool = mockPool;

      const result = await database.healthCheck();

      expect(result).toBe(false);
    });
  });
});

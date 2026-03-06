import { Pool, PoolConfig } from 'pg';

export class Database {
  private pool: Pool;

  constructor() {
    const config: PoolConfig = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'housekeeper',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      statement_timeout: 300000,
    };

    this.pool = new Pool(config);

    this.pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err);
    });
  }

  async initialize(): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS executions (
          id SERIAL PRIMARY KEY,
          timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
          commands INTEGER NOT NULL,
          result INTEGER NOT NULL,
          duration NUMERIC(10, 6) NOT NULL
        )
      `);
      
      await client.query(`
        CREATE INDEX IF NOT EXISTS idx_executions_timestamp 
        ON executions(timestamp DESC)
      `);
      
      console.log('Database schema initialized successfully');
    } catch (error) {
      console.error('Error initializing database schema:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  async insertExecution(
    commands: number,
    result: number,
    duration: number
  ): Promise<{ id: number; timestamp: Date }> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO executions (commands, result, duration)
        VALUES ($1, $2, $3)
        RETURNING id, timestamp
      `;
      
      const res = await client.query(query, [commands, result, duration]);
      return {
        id: res.rows[0].id,
        timestamp: res.rows[0].timestamp,
      };
    } catch (error) {
      console.error('Error inserting execution:', error);
      throw error;
    } finally {
      client.release();
    }
  }


  async close(): Promise<void> {
    await this.pool.end();
  }

  /*Health check for database connection*/
  async healthCheck(): Promise<boolean> {
    try {
      const client = await this.pool.connect();
      await client.query('SELECT 1');
      client.release();
      return true;
    } catch (error) {
      console.error('Database health check failed:', error);
      return false;
    }
  }
}

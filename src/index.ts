import express, { Application } from 'express';
import { Database } from './database';
import { RobotCleaningService } from './services/robotCleaningService';
import { createRouter } from './routes';
import dotenv from 'dotenv';

dotenv.config();

export async function createApp(): Promise<{ app: Application; database: Database }> {
  const app = express();
  const database = new Database();
  const robotService = new RobotCleaningService();
  
  await database.initialize();  
  
  const router = createRouter(robotService, database);
  app.use(express.json({limit:'10mb'}), router);

  app.use((req, res, next) => {
    req.setTimeout(300000);
    res.setTimeout(300000);
    next();
  });
  
  app.get('/health', async (req, res) => {
    const dbHealthy = await database.healthCheck();
    res.status(dbHealthy ? 200 : 503).json({
      status: dbHealthy ? 'healthy' : 'unhealthy',
      database: dbHealthy ? 'connected' : 'disconnected',
    });
  });
  
  
  return { app, database };
}

async function startServer(): Promise<void> {
  try {
    const { app, database } = await createApp();
    const port = parseInt(process.env.PORT || '5000');
    
    const server = app.listen(port, '0.0.0.0', () => {
      console.log(`Server is running on port ${port}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
    
    server.timeout = 300000;
    server.keepAliveTimeout = 310000;
    
    let shuttingDown = false;

    const gracefulShutdown = async (signal: string) => {
        if (shuttingDown) return;
      shuttingDown = true;
      console.log(`\nShutting down gracefully due to ${signal}...`);
      server.close(async () => {
        await database.close();
        console.log('Server closed');
        process.exit(0);
      });
      
      setTimeout(() => {
        console.error('Forced shutdown');
        process.exit(1);
      }, 10000).unref();
    };
    
    process.once('SIGTERM', () => void gracefulShutdown('SIGTERM'));
    process.once('SIGINT', () => void gracefulShutdown('SIGINT'));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

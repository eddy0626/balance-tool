import app from './app';
import { prisma } from './utils/db';

const PORT = process.env.PORT || 3001;

const server = app.listen(PORT, () => {
  console.log(`Balance Tool API v2.0 running on http://localhost:${PORT}`);
  console.log('Endpoints:');
  console.log('  GET  /api/health');
  console.log('  ---  Skills  ---');
  console.log('  GET  /api/skills');
  console.log('  GET  /api/skills/:id');
  console.log('  GET  /api/skills/category/:category');
  console.log('  POST /api/skills');
  console.log('  PUT  /api/skills/:id');
  console.log('  DELETE /api/skills/:id');
  console.log('  ---  Builds  ---');
  console.log('  GET  /api/builds');
  console.log('  GET  /api/builds/:id');
  console.log('  POST /api/builds');
  console.log('  PUT  /api/builds/:id');
  console.log('  DELETE /api/builds/:id');
  console.log('  ---  Versions  ---');
  console.log('  GET  /api/versions');
  console.log('  GET  /api/versions/:version');
  console.log('  POST /api/versions');
  console.log('  ---  Simulations  ---');
  console.log('  GET  /api/simulations');
  console.log('  GET  /api/simulations/:id');
  console.log('  POST /api/simulations');
});

// Graceful shutdown
async function shutdown(signal: string) {
  console.log(`\n${signal} received. Shutting down gracefully...`);

  server.close(async () => {
    console.log('HTTP server closed');
    await prisma.$disconnect();
    console.log('Database connection closed');
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('Force shutdown after timeout');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

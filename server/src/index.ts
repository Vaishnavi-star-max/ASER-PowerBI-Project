import { env } from './config.js';
import { connectDb, stopDb } from './db.js';
import { createApp } from './app.js';
import { seedDemoData } from './seed.js';

async function main() {
  await connectDb();

  if (env.SEED_DEMO_DATA) {
    await seedDemoData();
  }

  const app = createApp();
  const host = '0.0.0.0';
  const server = app.listen(env.PORT, host, () => {
    console.log(`API listening on http://${host}:${env.PORT}`);
  });

  const shutdown = async () => {
    server.close(() => {
      // server closed
    });
    await stopDb().catch(() => undefined);
    process.exit(0);
  };

  process.on('SIGINT', () => {
    void shutdown();
  });
  process.on('SIGTERM', () => {
    void shutdown();
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

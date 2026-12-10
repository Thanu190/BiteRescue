const { getEnv } = require('./config/env');
const { connectDB } = require('./config/db');
const { createApp } = require('./app');

async function startServer() {
  const { port, mongoUri } = getEnv();

  await connectDB(mongoUri);
  console.log('Connected to MongoDB');

  const app = createApp();
  app.listen(port, () => {
    console.log(`FoodLoop API server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FoodLoop server:', err.message);
  process.exit(1);
});

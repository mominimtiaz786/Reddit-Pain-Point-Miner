export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/reddit-miner',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
  },
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:4200',
});

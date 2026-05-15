import app from './app.js';
import logger from '#config/logger.js';

const PORT = Number.parseInt(process.env.PORT ?? '3000', 10);

app.listen(PORT, () => {
  logger.info(`Listening on http://localhost:${PORT}`);
});

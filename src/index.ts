import express, { Application } from 'express';
import routes from './routes/index';

const app: Application = express();
const port = 3000;

// Mount all routes
app.use('/api', routes);

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

export default app;

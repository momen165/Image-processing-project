import { Router } from 'express';
import imageRouter from './api/images';

const routes: Router = Router();

// Mount image resize route
routes.use('/images', imageRouter);

export default routes;

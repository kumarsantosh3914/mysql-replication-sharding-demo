import express from 'express';
import pingRouter from './ping.router';
import usersRouter from './users.router';

const v1Router = express.Router();

v1Router.use('/ping', pingRouter);
v1Router.use('/users', usersRouter);

export default v1Router;
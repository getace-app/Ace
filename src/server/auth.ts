import basicAuth from 'express-basic-auth';
import { Express } from 'express';
import { Storage } from './storage';
import { Logger } from '../shared/logger';
import { RequestHandler } from 'express';

export const initAuthManager = (app: Express): void => {
  const passcode = Storage.getPasscode();

  if (passcode === undefined || passcode === null || typeof passcode !== 'string') {
    return;
  }

  const users: Record<string, string> = {
    admin: passcode,
    device: passcode,
  };

  app.use(basicAuth({ users, challenge: true }));
  Logger.info('initiated basic authentication');
};

export const adminAuthManager: RequestHandler = (_req, _res, next) => {
  next();
};

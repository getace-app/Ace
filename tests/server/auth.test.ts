const mockStore = new Map<string, unknown>();

jest.mock('electron-store', () => {
  return jest.fn().mockImplementation(() => ({
    get: (key: string) => mockStore.get(key),
    set: (key: string, value: unknown) => mockStore.set(key, value),
    delete: (key: string) => mockStore.delete(key),
  }));
});

jest.mock('express-basic-auth', () => {
  return jest.fn().mockReturnValue((_req: unknown, _res: unknown, next: () => void) => next());
});

import { initAuthManager, adminAuthManager } from '../../src/server/auth';
import basicAuth from 'express-basic-auth';
import express from 'express';
import { Storage } from '../../src/server/storage';

describe('initAuthManager', () => {
  let app: express.Express;

  beforeEach(() => {
    mockStore.clear();
    delete process.env.ACE_PASSCODE;
    app = express();
    jest.clearAllMocks();
  });

  it('skips auth when no passcode is set', () => {
    initAuthManager(app);
    expect(basicAuth).not.toHaveBeenCalled();
  });

  it('applies auth when a stored passcode exists', () => {
    Storage.savePasscode('1234');
    initAuthManager(app);
    expect(basicAuth).toHaveBeenCalledWith({
      users: { admin: '1234', device: '1234' },
      challenge: true,
    });
  });

  it('skips auth when ACE_PASSCODE is set but no stored passcode', () => {
    process.env.ACE_PASSCODE = 'customreset';
    initAuthManager(app);
    expect(basicAuth).not.toHaveBeenCalled();
  });
});

describe('adminAuthManager', () => {
  it('calls next without blocking', () => {
    const next = jest.fn();
    const req = {} as express.Request;
    const res = {} as express.Response;
    adminAuthManager(req, res, next);
    expect(next).toHaveBeenCalled();
  });
});

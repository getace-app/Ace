jest.mock('electron-store', () => {
  const store = new Map<string, unknown>();
  return jest.fn().mockImplementation(() => ({
    get: (key: string) => store.get(key),
    set: (key: string, value: unknown) => store.set(key, value),
    delete: (key: string) => store.delete(key),
  }));
});

import { cache } from '../../src/server/cache';
import { Request, Response } from 'express';

function createMockReqRes(url: string) {
  const req = { originalUrl: url } as Request;
  const res = {
    type: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
  } as unknown as Response;
  return { req, res };
}

describe('cache middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Clear memory-cache between tests
    const memCache = require('memory-cache');
    memCache.clear();
  });

  it('passes through on cache miss and caches the response', () => {
    const middleware = cache(10);
    const { req, res } = createMockReqRes('/api/test');
    const next = jest.fn();

    middleware(req, res, next);
    expect(next).toHaveBeenCalled();

    // Simulate the route handler calling res.send
    res.send({ data: 'test' });
  });

  it('returns cached response on cache hit', () => {
    const middleware = cache(10);
    const next = jest.fn();

    // First request — cache miss
    const { req: req1, res: res1 } = createMockReqRes('/api/cached');
    middleware(req1, res1, next);
    res1.send({ data: 'cached-value' });

    // Second request — cache hit
    const { req: req2, res: res2 } = createMockReqRes('/api/cached');
    const next2 = jest.fn();
    middleware(req2, res2, next2);

    expect(next2).not.toHaveBeenCalled();
    expect(res2.type).toHaveBeenCalledWith('json');
    expect(res2.send).toHaveBeenCalled();
  });

  it('uses different cache keys for different URLs', () => {
    const middleware = cache(10);
    const next = jest.fn();

    const { req: req1, res: res1 } = createMockReqRes('/api/one');
    middleware(req1, res1, next);
    res1.send({ data: 'one' });

    const { req: req2, res: res2 } = createMockReqRes('/api/two');
    const next2 = jest.fn();
    middleware(req2, res2, next2);

    expect(next2).toHaveBeenCalled();
  });
});

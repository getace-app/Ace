import * as memCache from 'memory-cache';
import { RequestHandler, Response } from 'express';
import { Storage } from './storage';

const DEFAULT_CACHE_DURATION = 20;

interface CacheableResponse extends Response {
  sendResponse?: Response['send'];
}

export const cache = (duration: number = DEFAULT_CACHE_DURATION): RequestHandler => {
  return (req, res: CacheableResponse, next) => {
    const key = `_ace_mem_cache_${req.originalUrl || req.url}_${Storage.getShowHiddenFiles()}`;
    const cachedBody = memCache.get(key);
    if (cachedBody) {
      res.type('json');
      res.send(cachedBody);
    } else {
      res.sendResponse = res.send.bind(res);
      res.send = ((body: unknown) => {
        memCache.put(key, body, duration * 1000);
        res.sendResponse!(body);
        return res;
      }) as Response['send'];
      next();
    }
  };
};

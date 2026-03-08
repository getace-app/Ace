declare module 'mustache-express' {
  import { TemplateEngine } from 'express';
  function mustacheExpress(): TemplateEngine;
  export = mustacheExpress;
}

declare module 'memory-cache' {
  export function get(key: string): unknown;
  export function put(key: string, value: unknown, duration?: number): void;
}

declare module 'downloads-folder' {
  function downloadsFolder(): string;
  export = downloadsFolder;
}

declare module 'wifi-name' {
  function wifiName(): Promise<string>;
  export = wifiName;
}

declare module 'byte-size' {
  interface ByteSizeResult {
    value: string;
    unit: string;
  }
  function byteSize(bytes: number): ByteSizeResult;
  export = byteSize;
}

declare module 'express-basic-auth' {
  import { RequestHandler } from 'express';
  interface Options {
    users: Record<string, string>;
    challenge?: boolean;
  }
  function basicAuth(options: Options): RequestHandler;
  export = basicAuth;
}

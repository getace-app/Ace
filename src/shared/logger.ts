const isLoggingEnabled = process.env.NODE_ENV !== 'production';

interface ILogger {
  info: (...params: string[]) => void;
  error: (...params: string[]) => void;
  debug: (...params: string[]) => void;
  group: (name: string) => void;
  groupEnd: () => void;
}

const noop = (..._args: unknown[]) => {};

export const Logger: ILogger = isLoggingEnabled
  ? {
      info: (...params) => console.log(params.join(': ')),
      error: (...params) => console.error(params.join(': ')),
      debug: (...params) => console.debug(params.join(': ')),
      group: (name) => console.group(name),
      groupEnd: () => console.groupEnd(),
    }
  : {
      info: noop,
      error: noop,
      debug: noop,
      group: noop,
      groupEnd: noop,
    };

describe('Logger', () => {
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
    jest.resetModules();
  });

  it('calls console.log when logging is enabled', () => {
    process.env.NODE_ENV = 'development';
    jest.resetModules();
    const spy = jest.spyOn(console, 'log').mockImplementation();
    const { Logger } = require('../../src/shared/logger');

    Logger.info('tag', 'message');
    expect(spy).toHaveBeenCalledWith('tag: message');
    spy.mockRestore();
  });

  it('calls console.error for error logging', () => {
    process.env.NODE_ENV = 'development';
    jest.resetModules();
    const spy = jest.spyOn(console, 'error').mockImplementation();
    const { Logger } = require('../../src/shared/logger');

    Logger.error('tag', 'something failed');
    expect(spy).toHaveBeenCalledWith('tag: something failed');
    spy.mockRestore();
  });

  it('calls console.debug for debug logging', () => {
    process.env.NODE_ENV = 'development';
    jest.resetModules();
    const spy = jest.spyOn(console, 'debug').mockImplementation();
    const { Logger } = require('../../src/shared/logger');

    Logger.debug('debug info');
    expect(spy).toHaveBeenCalledWith('debug info');
    spy.mockRestore();
  });

  it('is silent in production', () => {
    process.env.NODE_ENV = 'production';
    jest.resetModules();
    const logSpy = jest.spyOn(console, 'log').mockImplementation();
    const errorSpy = jest.spyOn(console, 'error').mockImplementation();
    const { Logger } = require('../../src/shared/logger');

    Logger.info('should not appear');
    Logger.error('should not appear');
    expect(logSpy).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();

    logSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it('supports group and groupEnd', () => {
    process.env.NODE_ENV = 'development';
    jest.resetModules();
    const groupSpy = jest.spyOn(console, 'group').mockImplementation();
    const groupEndSpy = jest.spyOn(console, 'groupEnd').mockImplementation();
    const { Logger } = require('../../src/shared/logger');

    Logger.group('test group');
    Logger.groupEnd();
    expect(groupSpy).toHaveBeenCalledWith('test group');
    expect(groupEndSpy).toHaveBeenCalled();

    groupSpy.mockRestore();
    groupEndSpy.mockRestore();
  });
});

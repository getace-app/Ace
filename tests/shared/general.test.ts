jest.mock('electron', () => ({
  shell: {
    openExternal: jest.fn().mockResolvedValue(undefined),
  },
}));

import { generateRandomDigits, openUrl } from '../../src/shared/general';
import { shell } from 'electron';

describe('generateRandomDigits', () => {
  it('returns a number with the default 5 digits', () => {
    const result = generateRandomDigits();
    expect(result).toBeGreaterThanOrEqual(10000);
    expect(result).toBeLessThan(100000);
  });

  it('returns a number with the specified length', () => {
    const result = generateRandomDigits(3);
    expect(result).toBeGreaterThanOrEqual(100);
    expect(result).toBeLessThan(1000);
  });

  it('returns a number with 1 digit', () => {
    const result = generateRandomDigits(1);
    expect(result).toBeGreaterThanOrEqual(1);
    expect(result).toBeLessThan(10);
  });

  it('returns a number with 8 digits', () => {
    const result = generateRandomDigits(8);
    expect(result).toBeGreaterThanOrEqual(10000000);
    expect(result).toBeLessThan(100000000);
  });

  it('produces different values across calls', () => {
    const results = new Set(Array.from({ length: 20 }, () => generateRandomDigits()));
    expect(results.size).toBeGreaterThan(1);
  });
});

describe('openUrl', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls shell.openExternal with the given URL', () => {
    openUrl('https://example.com');
    expect(shell.openExternal).toHaveBeenCalledWith('https://example.com');
  });

  it('invokes the callback after opening', async () => {
    const callback = jest.fn();
    openUrl('https://example.com', callback);
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(callback).toHaveBeenCalled();
  });

  it('works without a callback', () => {
    expect(() => openUrl('https://example.com')).not.toThrow();
  });
});

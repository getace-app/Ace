import path from 'path';

export const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
export const platform = process.platform;
export const showDevTools = process.env.NODE_ENV !== 'production';
export const turnOnLogging = process.env.NODE_ENV !== 'production';

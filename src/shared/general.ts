import { shell } from 'electron';

export const generateRandomDigits = (length: number = 5): number => {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  return Math.floor(Math.random() * (max - min) + min);
};

export const openUrl = (url: string, onComplete?: (result: void) => void): void => {
  shell.openExternal(url).then(result => onComplete && onComplete(result));
};

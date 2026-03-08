import os from 'os';
import fs from 'fs';
import path from 'path';
import { Logger } from './logger';
import byteSize from 'byte-size';
import downloadsFolder from 'downloads-folder';

const FILE_SEPARATOR = '/';
const DOT_FILES_CHAR_REGEX = /^[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/;

const resolveHomeDir = (): string => {
  try {
    return downloadsFolder();
  } catch (e) {
    console.log(e);
  }
  return os.homedir();
};

export interface AbsolutePath {
  raw: string;
  encoded: string;
}

export interface FileRecord {
  name: string;
  ext: string;
  isDir: boolean;
  permission: string;
  absolutePath: AbsolutePath;
  fileCounts: number;
  sizeText: string;
  breadcrumb?: Record<string, AbsolutePath>;
  root?: FileRecord;
  size?: number;
  birthtimeMs?: number;
  mtimeMs?: number;
  [key: string]: unknown;
}

const toAbsolutePath = (absolutePath: string): AbsolutePath => {
  absolutePath = path.normalize(absolutePath);
  absolutePath = absolutePath.replace(/\\/g, FILE_SEPARATOR);
  return {
    raw: absolutePath,
    encoded: btoa(unescape(absolutePath)),
  };
};

const toFileRecord = (filePath: string, name: string): FileRecord => {
  const stats = fs.statSync(filePath);
  const size = stats.size;
  const permission = '0' + (stats.mode & parseInt('777', 8)).toString(8);
  const { value, unit } = byteSize(size);
  const ext = path.extname(filePath);
  const isDir = fs.lstatSync(filePath).isDirectory();
  let fileCounts = 0;

  if (isDir) {
    fileCounts = fs.readdirSync(filePath).length;
  }

  return {
    name,
    ext,
    isDir,
    permission,
    absolutePath: toAbsolutePath(filePath),
    ...stats,
    fileCounts,
    sizeText: `${value}${unit}`,
  };
};

const toBreadCrumb = (filePath: string): Record<string, AbsolutePath> => {
  if (!filePath) return {};

  filePath = path.normalize(filePath);
  filePath = filePath.replace(/\\/g, FILE_SEPARATOR);
  let pathNames = filePath.split(FILE_SEPARATOR);
  if (pathNames.length > 0 && pathNames[0] === '') {
    pathNames = pathNames.filter(name => name.length > 0);
    pathNames[0] = `/${pathNames[0]}`;
  }

  const pathNamesLen = pathNames.length;
  const pathNamesEncoded: Record<string, AbsolutePath> = {};
  if (pathNamesLen > 0) {
    let rawPath = '';
    for (let i = 0; i < pathNamesLen; i++) {
      const encodedPathInput = pathNames[i];
      if (encodedPathInput.length > 0) {
        rawPath += encodedPathInput + FILE_SEPARATOR;

        if (i === pathNamesLen - 1) {
          rawPath = filePath;
        }
        rawPath = path.normalize(rawPath);
        const cleanName = encodedPathInput.replace(/\//, '');
        pathNamesEncoded[cleanName] = {
          raw: rawPath,
          encoded: btoa(rawPath),
        };
      }
    }
  }
  return pathNamesEncoded;
};

interface ListFilesOptions {
  page?: number;
  size?: number;
  showDotFiles?: boolean;
}

export interface ListFilesResult {
  data: FileRecord[];
  dataSize: number;
  totalSize: number;
}

export const OsPathUtils = {
  homedir: () => resolveHomeDir(),
  tmpdir: () => os.tmpdir(),
  basename: (inp: string) => path.basename(inp),
  timedTmpFileName: (ext: string, name: string = '') => {
    const date = new Date();
    return `Ace_${name}${date.getTime()}.${ext}`;
  },
  asFileRecord: (filePath: string) => toFileRecord(filePath, path.basename(filePath)),
};

export const ListFilesIn = (
  filePath: string,
  { page = 0, size = 20, showDotFiles }: ListFilesOptions
): ListFilesResult => {
  const files: FileRecord[] = [];
  filePath = filePath.replace(/\\/g, FILE_SEPARATOR);

  const rootName = path.basename(filePath);
  const rootRecord = toFileRecord(filePath, rootName);
  const totalSize = rootRecord.fileCounts;
  if (page === 0) {
    rootRecord.breadcrumb = toBreadCrumb(filePath);
    files.push(rootRecord);
  }

  if (fs.lstatSync(filePath).isDirectory()) {
    const start = page * size;
    const end = start + size - 1;
    let allFiles = fs.readdirSync(filePath);
    if (!showDotFiles) {
      allFiles = allFiles.filter(name => name && !DOT_FILES_CHAR_REGEX.test(name));
    }
    allFiles.slice(start, end).forEach(name => {
      const absolutePath = `${filePath}${FILE_SEPARATOR}${name}`;
      try {
        const fileRecord = toFileRecord(absolutePath, name);
        fileRecord.root = rootRecord;
        files.push(fileRecord);
      } catch (e) {
        Logger.error(String(e));
      }
    });
  }

  return { data: files, dataSize: files.length, totalSize };
};

export { FILE_SEPARATOR };

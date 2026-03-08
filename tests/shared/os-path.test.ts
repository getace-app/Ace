jest.mock('downloads-folder', () => jest.fn(() => '/tmp/ace-test-downloads'));

import fs from 'fs';
import os from 'os';
import path from 'path';
import { OsPathUtils, ListFilesIn } from '../../src/shared/os-path';

describe('OsPathUtils', () => {
  it('homedir returns downloads folder', () => {
    const home = OsPathUtils.homedir();
    expect(home).toBe('/tmp/ace-test-downloads');
  });

  it('tmpdir returns os temp directory', () => {
    expect(OsPathUtils.tmpdir()).toBe(os.tmpdir());
  });

  it('basename returns the file name', () => {
    expect(OsPathUtils.basename('/some/path/file.txt')).toBe('file.txt');
    expect(OsPathUtils.basename('/dir/')).toBe('dir');
  });

  it('timedTmpFileName produces a timestamped name', () => {
    const name = OsPathUtils.timedTmpFileName('zip', 'Download_');
    expect(name).toMatch(/^Ace_Download_\d+\.zip$/);
  });

  it('timedTmpFileName works without a name prefix', () => {
    const name = OsPathUtils.timedTmpFileName('txt');
    expect(name).toMatch(/^Ace_\d+\.txt$/);
  });

  it('asFileRecord returns a record for a real file', () => {
    const tmpFile = path.join(os.tmpdir(), 'ace-test-file.txt');
    fs.writeFileSync(tmpFile, 'hello');
    try {
      const record = OsPathUtils.asFileRecord(tmpFile);
      expect(record.name).toBe('ace-test-file.txt');
      expect(record.ext).toBe('.txt');
      expect(record.isDir).toBe(false);
      expect(record.absolutePath.raw).toContain('ace-test-file.txt');
      expect(record.sizeText).toBeDefined();
    } finally {
      fs.unlinkSync(tmpFile);
    }
  });
});

describe('ListFilesIn', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ace-test-'));
    fs.writeFileSync(path.join(tmpDir, 'a.txt'), 'file a');
    fs.writeFileSync(path.join(tmpDir, 'b.txt'), 'file b');
    fs.mkdirSync(path.join(tmpDir, 'subdir'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('lists files in a directory', () => {
    const result = ListFilesIn(tmpDir, { page: 0, size: 20 });
    expect(result.dataSize).toBeGreaterThanOrEqual(3);
    expect(result.totalSize).toBe(3);

    const names = result.data.map(f => f.name);
    expect(names).toContain('a.txt');
    expect(names).toContain('b.txt');
    expect(names).toContain('subdir');
  });

  it('includes root record with breadcrumb on page 0', () => {
    const result = ListFilesIn(tmpDir, { page: 0, size: 20 });
    const root = result.data[0];
    expect(root.breadcrumb).toBeDefined();
    expect(root.isDir).toBe(true);
  });

  it('identifies directories vs files', () => {
    const result = ListFilesIn(tmpDir, { page: 0, size: 20 });
    const subdir = result.data.find(f => f.name === 'subdir');
    const file = result.data.find(f => f.name === 'a.txt');
    expect(subdir?.isDir).toBe(true);
    expect(file?.isDir).toBe(false);
  });

  it('filters dot files when showDotFiles is false', () => {
    fs.writeFileSync(path.join(tmpDir, '.hidden'), 'secret');
    const result = ListFilesIn(tmpDir, { page: 0, size: 20, showDotFiles: false });
    const names = result.data.map(f => f.name);
    expect(names).not.toContain('.hidden');
  });

  it('includes dot files when showDotFiles is true', () => {
    fs.writeFileSync(path.join(tmpDir, '.hidden'), 'secret');
    const result = ListFilesIn(tmpDir, { page: 0, size: 20, showDotFiles: true });
    const names = result.data.map(f => f.name);
    expect(names).toContain('.hidden');
  });
});

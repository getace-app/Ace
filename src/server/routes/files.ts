import express from 'express';
import path from 'path';
import fs from 'fs';
import archiver from 'archiver';

import { Storage } from '../storage';
import { ListFilesIn, OsPathUtils } from '../../shared/os-path';
import { Logger } from '../../shared/logger';
import { cache } from '../cache';
import { PROJECT_ROOT } from '../../main/config';

const Constants = require(path.join(PROJECT_ROOT, 'public', 'constants'));

const TAG = 'fileRouter';
const router = express.Router();

router.get('/ListFiles', cache(), (req, res) => {
  const query = req.query;
  const filePath = query.path as string | undefined;
  const page = query.page as string | undefined;
  const size = query.size as string | undefined;

  let decodedPath = Storage.getData(Constants.DEFAULT_DIR) as string;
  let success = true;
  let data: unknown[] | null = null;
  let dataSize: number | null = null;
  let totalSize: number | null = null;
  let queryMore = false;
  let reqPage: number | null = null;
  let reqSize: number | null = null;
  let message = ':ListFiles: successful';

  if (page || size) {
    try {
      reqPage = parseInt(page!, 10);
      reqSize = parseInt(size!, 10);
    } catch (e) {
      Logger.error(TAG, String(e));
      success = false;
      message = `:ListFiles: failed to parse page=${page} and size=${size}`;
    }
  }

  if (success && filePath) {
    try {
      decodedPath = atob(filePath);
      Storage.saveDefaultDirectory(decodedPath);
    } catch (e) {
      Logger.error(TAG, String(e));
      success = false;
      message = ':ListFiles: failed to decode path';
    }
  }

  if (success) {
    try {
      const showDotFiles = Storage.getShowHiddenFiles();
      const listFiles = ListFilesIn(decodedPath, {
        page: reqPage ?? undefined,
        size: reqSize ?? undefined,
        showDotFiles,
      });
      data = listFiles.data;
      dataSize = listFiles.dataSize;
      totalSize = listFiles.totalSize;
      queryMore = ((reqPage ?? 0) * (reqSize ?? 20)) < (totalSize ?? 0);
    } catch (e) {
      Logger.error(TAG, String(e));
      success = false;
      message = `:ListFiles: failed to list files in path ${decodedPath}`;

      const homedir = OsPathUtils.homedir();
      if (decodedPath !== homedir) {
        res.status(301).redirect(
          `ListFiles?page=${page}&size=${size}&path=${btoa(homedir)}`
        );
        return;
      }
    }
  }

  const meta = { page: reqPage, size: reqSize, dataSize, queryMore, totalSize };

  if (success) {
    addFileAccessToHistory(
      Constants.HIST_TAGS.ACCESSED_FILE_LIST,
      decodedPath,
      { ...req.headers }
    ).catch();
  }

  res.send({ success, data, meta, message, _props: { query } });
});

router.get('/ListFiles/:encodedPath/download', (req, res) => {
  const { encodedPath } = req.params;
  try {
    const decodedPath = atob(encodedPath);

    addFileAccessToHistory(
      Constants.HIST_TAGS.DOWNLOAD,
      decodedPath,
      { ...req.headers }
    ).catch();

    res.download(decodedPath, null as unknown as string, { dotfiles: 'allow' });
  } catch (e) {
    Logger.error(TAG, String(e));
    res.send({
      status: 'error',
      code: 'ERR_001',
      message: 'Error downloading specified file',
    });
  }
});

router.post('/ListFiles/download', async (req, res) => {
  const { files = [] } = req.body as { files: string[] };

  if (!files || files.length === 0) {
    res.send({
      status: 'error',
      code: 'ERR_002',
      message: 'Please specify the file(s) you want to download',
    });
    return;
  }

  let fileEncodedPath = files[0];
  if (files.length > 1) {
    const zipFilePath = path.join(
      OsPathUtils.tmpdir(),
      OsPathUtils.timedTmpFileName('zip', 'Download_')
    );
    const output = fs.createWriteStream(zipFilePath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.pipe(output);
    files.forEach(encodedFilePath => {
      const filePath = atob(encodedFilePath);
      archive.file(filePath, { name: OsPathUtils.basename(filePath) });
    });
    await archive.finalize();
    fileEncodedPath = btoa(zipFilePath);

    addFileAccessToHistory(
      Constants.HIST_TAGS.ZIP_FOR_DOWNLOAD,
      zipFilePath,
      { ...req.headers }
    ).catch();
  }

  res.send(`/api/ListFiles/${fileEncodedPath}/download`);
});

const addFileAccessToHistory = async (
  type: string,
  filePath: string,
  meta: Record<string, unknown> = {}
): Promise<void> => {
  Storage.addToAccessHistory({
    type,
    meta,
    data: OsPathUtils.asFileRecord(filePath),
  }).catch();
};

export { router as filesRouter };

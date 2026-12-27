import { Request, Response } from 'express';
import { historyRouter } from '../../src/server/routes/history';
import { Storage } from '../../src/server/storage';

jest.mock('memory-cache');
jest.mock('../../src/server/storage', () => ({
  Storage: {
    addToAccessHistory: jest.fn().mockResolvedValue(undefined),
    getAccessHistory: jest.fn(),
    getShowHiddenFiles: () => false,
  },
}));

function requestHistory(records: { type: string; createdAt: number }[]) {
  jest.mocked(Storage.getAccessHistory).mockReturnValue(
    Object.fromEntries(records.map(record => [record.createdAt, record]))
  );
  const req = { method: 'GET', url: '/History', headers: {} } as Request;
  const send = jest.fn();
  historyRouter(req, { send } as unknown as Response, jest.fn());
  return send.mock.calls[0][0].data;
}

describe('GET /History', () => {
  it('returns the 20 most recent file activities without counting history page views', () => {
    const downloads = Array.from({ length: 22 }, (_, i) => ({ type: 'download', createdAt: i * 2 }));
    const records = downloads.flatMap(download => [
      download,
      { type: 'accessed_history_page', createdAt: download.createdAt + 1 },
    ]);

    expect(requestHistory(records)).toEqual(downloads.slice(2).reverse());
  });

  it('keeps older file activity visible after repeated visits to the history page', () => {
    const listing = { type: 'access_file_list', createdAt: 1 };
    const views = Array.from({ length: 20 }, (_, i) => ({
      type: 'accessed_history_page',
      createdAt: i + 2,
    }));

    expect(requestHistory([listing, ...views])).toEqual([listing]);
    expect(requestHistory(views)).toEqual([]);
  });
});

import express from 'express';
import path from 'path';
import { Storage } from '../storage';
import { cache } from '../cache';
import { PROJECT_ROOT } from '../../main/config';

const Constants = require(path.join(PROJECT_ROOT, 'public', 'constants'));

const router = express.Router();

router.get('/History', cache(), (req, res) => {
  Storage.addToAccessHistory({
    type: Constants.HIST_TAGS.ACCESSED_HISTORY_PAGE,
    meta: { ...req.headers },
  }).catch();

  const historyArray = Object.values(Storage.getAccessHistory())
    .filter(record => record.type !== Constants.HIST_TAGS.ACCESSED_HISTORY_PAGE)
    .slice(-20)
    .reverse();
  res.send({
    success: true,
    data: historyArray,
    message: ':History: successful',
  });
});

export { router as historyRouter };

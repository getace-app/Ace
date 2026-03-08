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

  let historyList = Storage.getAccessHistory();
  const historyArray = Object.values(historyList).reverse().slice(0, 20);
  res.send({
    success: true,
    data: historyArray,
    message: ':History: successful',
  });
});

export { router as historyRouter };

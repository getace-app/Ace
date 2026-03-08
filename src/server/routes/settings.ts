import express from 'express';
import { Storage } from '../storage';
import { cache } from '../cache';

const router = express.Router();

router.post('/Passcode', (req, res) => {
  const passcode = req.body.passcode;
  if (passcode !== undefined && passcode.length === 4) {
    if (Storage.savePasscode(passcode)) {
      Storage.savePendingRestart(true);
      res.sendStatus(202);
      return;
    }
  }
  res.status(400).send(`invalid passcode : ${passcode}`);
});

router.get('/Passcode', (_req, res) => {
  res.send(Storage.getPasscode());
});

router.get('/NetworkAdapters', cache(), (_req, res) => {
  res.send({
    adapters: Storage.getNetworkAdapters(),
    defaultAdapter: Storage.getDefaultNetworkAdapter(),
  });
});

router.post('/DefaultNetworkAdapters', cache(), (req, res) => {
  const adapterName = req.body.name;
  const allAdapters = Storage.getNetworkAdapters();
  if (allAdapters.includes(adapterName)) {
    Storage.saveDefaultNetworkAdapter(adapterName);
    Storage.savePendingRestart(true);
    res.sendStatus(202);
    return;
  }
  res.status(400).send(`invalid adapter selected : ${adapterName}`);
});

router.get('/OtherSettings', cache(), (_req, res) => {
  res.send({
    joinByQR: Storage.getJoinByQRState(),
    defaultDirectory: Storage.getDefaultDirectory(),
    showHiddenFiles: Storage.getShowHiddenFiles(),
  });
});

router.post('/OtherSettings', (req, res) => {
  const body = req.body;

  if (body.defaultDirectory) Storage.saveDefaultDirectory(body.defaultDirectory);
  Storage.saveJoinByQRState(body.joinByQR === true);
  Storage.saveShowHiddenFiles(body.showHiddenFiles === true);
  Storage.savePendingRestart(true);

  res.send({
    joinByQR: Storage.getJoinByQRState(),
    defaultDirectory: Storage.getDefaultDirectory(),
    showHiddenFiles: Storage.getShowHiddenFiles(),
  });
});

router.get('/PendingRestart', (_req, res) => {
  const pendingRestart = Storage.getPendingRestart();
  if (pendingRestart) Storage.savePendingRestart(false);
  res.send(pendingRestart);
});

export { router as settingsRouter };

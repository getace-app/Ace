import { app, BrowserWindow, crashReporter, dialog } from 'electron';
import ElectronStore from 'electron-store';
import path from 'path';
import { configureIpcEvents, defWinHeight } from './ipc-events';
import { PROJECT_ROOT } from './config';

const appName = 'Ace';

crashReporter.start({
  submitURL: 'https://us-central1-ace-func.cloudfunctions.net/crashReport',
  rateLimit: true,
});

dialog.showErrorBox = function (title: string, content: string) {
  console.error(`${title}\n${content}`);
};

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 386,
    height: defWinHeight,
    title: appName,
    resizable: false,
    frame: false,
    alwaysOnTop: false,
    transparent: true,
    icon: path.join(PROJECT_ROOT, 'build', 'icon.png'),
    maximizable: false,
    webPreferences: {
      nodeIntegration: true,
      sandbox: false,
      preload: path.join(__dirname, '..', 'preload.js'),
    },
  });

  win.removeMenu();
  win.loadFile(path.join(PROJECT_ROOT, 'views', 'index.html')).catch();
  return win;
}

app.whenReady().then(function () {
  let win = createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      win = createWindow();
    }
    configureIpcEvents(win);
  });

  configureIpcEvents(win);
  ElectronStore.initRenderer();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

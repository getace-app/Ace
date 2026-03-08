import { ipcMain, BrowserWindow } from 'electron';

const MINIMIZE_APP = 'minimizeApp';
const SHOW_DEVTOOLS = 'showDevTools';
const QUIT = 'quit';
const OPEN_HELP_SECTION = 'openHelpSection';
const CLOSE_HELP_SECTION = 'closeHelpSection';

export const defWinHeight = 190;

export const eventNames = {
  MINIMIZE_APP,
  SHOW_DEVTOOLS,
  QUIT,
  OPEN_HELP_SECTION,
  CLOSE_HELP_SECTION,
};

export const configureIpcEvents = (win: BrowserWindow): void => {
  ipcMain.on(MINIMIZE_APP, () => {
    win.minimize();
  });

  ipcMain.on(SHOW_DEVTOOLS, (_event, options: { mode: string } = { mode: 'undocked' }) => {
    win.webContents.openDevTools(options as Electron.OpenDevToolsOptions);
  });

  ipcMain.on(QUIT, () => {
    for (const name of Object.values(eventNames)) {
      ipcMain.removeAllListeners(name);
    }
    win.close();
  });

  ipcMain.on(OPEN_HELP_SECTION, () => {
    win.setBounds({ height: 570 }, true);
  });

  ipcMain.on(CLOSE_HELP_SECTION, () => {
    win.setBounds({ height: defWinHeight }, true);
  });
};

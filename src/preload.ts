import { contextBridge, ipcRenderer } from 'electron';
import path from 'path';
import { platform, showDevTools, PROJECT_ROOT } from './main/config';
import { Server } from './server';
import { openUrl } from './shared/general';
import { InternetProtocolUtils } from './shared/network';
import { Logger } from './shared/logger';
import { eventNames } from './main/ipc-events';

const { MINIMIZE_APP, SHOW_DEVTOOLS, QUIT, OPEN_HELP_SECTION, CLOSE_HELP_SECTION } = eventNames;

const pkg = require(path.join(PROJECT_ROOT, 'package.json'));

contextBridge.exposeInMainWorld('ace', {
  config: {
    platform,
    showDevTools,
  },
  app: {
    minimize: () => ipcRenderer.send(MINIMIZE_APP),
    showDevTools: () => ipcRenderer.send(SHOW_DEVTOOLS),
    quit: () => ipcRenderer.send(QUIT),
    openHelpSection: () => ipcRenderer.send(OPEN_HELP_SECTION),
    closeHelpSection: () => ipcRenderer.send(CLOSE_HELP_SECTION),
    version: pkg.version,
  },
  Server,
  openUrl,
  InternetProtocolUtils,
  Logger,
});

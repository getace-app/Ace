import mustacheExpress from 'mustache-express';
import bodyParser from 'body-parser';
import express from 'express';
import path from 'path';

import { PROJECT_ROOT } from '../main/config';
import { Logger } from '../shared/logger';
import { Storage } from './storage';
import { OsPathUtils } from '../shared/os-path';
import { generateRandomDigits } from '../shared/general';
import { getLocalIp, isServerPortAvailable } from '../shared/network';
import { initAuthManager } from './auth';
import { filesRouter } from './routes/files';
import { indexRouter } from './routes';
import { historyRouter } from './routes/history';
import { settingsRouter } from './routes/settings';

const Constants = require(path.join(PROJECT_ROOT, 'public', 'constants'));

const TAG = 'Server/index.ts';

const expressApp = express();

enum ServerState {
  RUNNING = 1,
  STOPPED = -1,
}

interface ServerType {
  serverUrl: string;
  serverPort: number;
  server: ReturnType<typeof expressApp.listen> | undefined;
  serverState: ServerState;
  getLocalIp: () => string;
  getServerUrl: (forceLocal?: boolean) => string;
  qrcodeUrl: () => string;
  settingsUrl: () => string;
  deviceHistoryUrl: () => string;
  startServer: (opts: { onStarted?: (server: ServerType) => void }) => void;
  stopServer: (opts: { onStopped?: (server: ServerType) => void }) => void;
}

const ServerImpl: ServerType = {
  serverUrl: '',
  serverPort: 0,
  server: undefined,
  serverState: ServerState.STOPPED,

  getLocalIp: () => getLocalIp(),

  getServerUrl(forceLocal = false) {
    return forceLocal
      ? `http://localhost:${ServerImpl.serverPort}`
      : `http://${ServerImpl.serverUrl}:${ServerImpl.serverPort}`;
  },

  qrcodeUrl() {
    return `${ServerImpl.getServerUrl()}/qrcode.html`;
  },

  settingsUrl() {
    return `${ServerImpl.getServerUrl()}/settings.html`;
  },

  deviceHistoryUrl() {
    return `${ServerImpl.getServerUrl()}/history.html`;
  },

  startServer({ onStarted }) {
    initAuthManager(expressApp);
    ServerImpl.serverUrl = ServerImpl.getLocalIp();

    Logger.info(TAG, 'Attempting to start server');

    if (ServerImpl.serverState === ServerState.RUNNING) {
      Logger.info(TAG, 'Server already running...');
      Logger.info(TAG, `Server IP Address -> ${ServerImpl.getServerUrl()}`);
      return;
    }

    const lastServerPort = Storage.getData(Constants.LAST_IP_PORT_KEY) as string | undefined;
    isServerPortAvailable(lastServerPort, function onLoaded(port: number) {
      Logger.info(TAG, `Using port -> ${port}`);
      ServerImpl.server = expressApp.listen(port, () => {
        const addr = ServerImpl.server!.address();
        ServerImpl.serverPort = typeof addr === 'object' && addr ? addr.port : port;

        Storage.saveData(Constants.LAST_IP_PORT_KEY, ServerImpl.serverPort);
        Logger.info(TAG, `Saved port ${ServerImpl.serverPort} to storage`);
        Logger.info(TAG, `Server IP Address -> ${ServerImpl.getServerUrl()}`);

        ServerImpl.serverState = ServerState.RUNNING;
        onStarted && onStarted(ServerImpl);
      });
    });
  },

  stopServer({ onStopped }) {
    const currentState = ServerImpl.serverState;
    Logger.info(TAG, `current server state ${currentState}`);

    let triggeredCallback = false;

    if (currentState !== ServerState.STOPPED && ServerImpl.server !== undefined) {
      ServerImpl.server.close(() => {
        Logger.info(TAG, `All connections on ${ServerImpl.serverPort} closed!`);
        if (!triggeredCallback) {
          triggeredCallback = true;
          onStopped && onStopped(ServerImpl);
        }
        ServerImpl.serverState = ServerState.STOPPED;
      });
    }

    setTimeout(() => {
      Logger.info(TAG, 'Server force closed!');
      if (currentState !== ServerState.STOPPED && !triggeredCallback) {
        triggeredCallback = true;
        onStopped && onStopped(ServerImpl);
      }
      ServerImpl.serverState = ServerState.STOPPED;
    }, 3000);

    Logger.info(TAG, 'Server stopped, goodbye!');
  },
};

const initAppServer = (): void => {
  const connectionId = Storage.getData(Constants.CONNECTION_ID);
  if (!connectionId) {
    Storage.saveData(Constants.CONNECTION_ID, generateRandomDigits(16));
  }

  const defaultDir = Storage.getData(Constants.DEFAULT_DIR);
  if (!defaultDir) {
    Storage.saveData(Constants.DEFAULT_DIR, OsPathUtils.homedir());
  }
};

// Self-invoking setup
(() => {
  Logger.info(TAG, 'Constructing server instance');

  ServerImpl.serverUrl = ServerImpl.getLocalIp();
  Logger.info(TAG, `Generated IP address -> ${ServerImpl.getLocalIp()}`);

  expressApp.engine('html', mustacheExpress());
  expressApp.use(bodyParser.json());
  expressApp.use(bodyParser.urlencoded({ extended: true }));

  initAuthManager(expressApp);

  expressApp.use('/', indexRouter);
  expressApp.use('/api', filesRouter);
  expressApp.use('/api', historyRouter);
  expressApp.use('/api', settingsRouter);
  Logger.info(TAG, 'Prepared routers...');

  expressApp.use(express.static(path.join(PROJECT_ROOT, 'public')));
  expressApp.use(express.static(path.join(PROJECT_ROOT, 'app')));
  Logger.info(TAG, 'Prepared static files...');

  initAppServer();
  Logger.info(TAG, 'Prepared storage...');
})();

export { ServerImpl as Server, ServerState };

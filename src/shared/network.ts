import os from 'os';
import wifiName from 'wifi-name';
import { Logger } from './logger';
import { Storage } from '../server/storage';

function getIPv4Address(iFaces: os.NetworkInterfaceInfo[]): string | undefined {
  for (const iface of iFaces) {
    if (iface.family === 'IPv4' && !iface.internal) {
      Logger.info(JSON.stringify(iface));
      return iface.address;
    }
  }
  return undefined;
}

const provideLocalIp = (): string | undefined => {
  Logger.group('Network Adapters Info');
  const networkInterfaceName = Storage.getDefaultNetworkAdapter();

  let ipAddress: string | undefined;
  const iFaces = os.networkInterfaces();
  const iFacesKeys = Object.keys(iFaces) ?? [];

  const selectedInterfaceAvailable = iFacesKeys.some(
    ifName => ifName === networkInterfaceName && iFaces[ifName]!.length > 0
  );

  if (selectedInterfaceAvailable) {
    ipAddress = getIPv4Address(iFaces[networkInterfaceName]!);
  }

  if (ipAddress === undefined) {
    for (const ifName of iFacesKeys) {
      Logger.group(ifName);
      ipAddress = getIPv4Address(iFaces[ifName]!);
      if (ipAddress !== undefined) {
        Storage.saveDefaultNetworkAdapter(ifName);
      }
      Logger.groupEnd();
    }
  }
  Logger.groupEnd();

  Storage.saveNetworkAdapters(iFacesKeys);

  return ipAddress;
};

export const isServerPortAvailable = (port: string | number | undefined, onLoaded: (port: number) => void): void => {
  if (port === undefined || port === null) {
    onLoaded(0);
    return;
  }

  let _port: number;
  Logger.info('InternetProtocolUtils', `checking port ${port}`);
  try {
    _port = typeof port === 'number' ? port : parseInt(port, 10);
  } catch (e) {
    onLoaded(0);
    Logger.error('InternetProtocolUtils', String(e));
    return;
  }

  fetch(`http://localhost:${_port}`, { method: 'OPTIONS' })
    .then(() => onLoaded(0))
    .catch(() => onLoaded(_port));
};

export const getLocalIp = (): string => {
  return provideLocalIp() || 'localhost';
};

export const InternetProtocolUtils = {
  wifiName,
};

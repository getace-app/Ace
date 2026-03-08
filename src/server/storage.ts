import Store from 'electron-store';

const storage = new Store({ name: 'ace-store' });

const STORAGE_PREFIX = 'ACE_';
const HISTORY_STORAGE_KEY = 'ACCESS_HISTORY';
const PASSCODE_STORAGE_KEY = 'PASSCODE';
const NETWORK_INTERFACES_STORAGE_KEY = 'networkInterfaces';
const DEFAULT_NETWORK_INTERFACE_STORAGE_KEY = 'defaultNetworkInterfaceName';
const JOIN_BY_QR = 'joinbyQR';
const PENDING_SERVER_RESTART = 'pendingServerRestart';
const SHOW_HIDDEN_FILES = 'showHiddenFiles';
const DEFAULT_DIR_KEY = 'DEFAULT_DIR_v18';

interface HistoryRecord {
  type?: string;
  meta?: Record<string, unknown>;
  data?: unknown;
  createdAt?: number;
}

class StorageImpl {
  saveData(key: string, input: unknown): void {
    storage.set(STORAGE_PREFIX + key, input);
  }

  getData(key: string): unknown {
    return storage.get(STORAGE_PREFIX + key);
  }

  savePasscode(passcode: string): boolean {
    if (passcode === '0000') {
      storage.delete(`${STORAGE_PREFIX}${PASSCODE_STORAGE_KEY}`);
    } else {
      this.saveData(PASSCODE_STORAGE_KEY, btoa(passcode));
    }
    return true;
  }

  getPasscode(): string | null {
    const passcode = this.getData(PASSCODE_STORAGE_KEY) as string | undefined;
    return passcode ? atob(passcode) : null;
  }

  getStorage(): Store {
    return storage;
  }

  async addToAccessHistory(record: HistoryRecord): Promise<void> {
    const _record = {
      ...record,
      createdAt: Date.now(),
    };
    this.saveData(`${HISTORY_STORAGE_KEY}.${_record.createdAt}`, _record);
  }

  getAccessHistory(): Record<string, HistoryRecord> {
    return (this.getData(HISTORY_STORAGE_KEY) as Record<string, HistoryRecord>) ?? {};
  }

  saveNetworkAdapters(adapters: string[]): void {
    this.saveData(NETWORK_INTERFACES_STORAGE_KEY, adapters);
  }

  getNetworkAdapters(): string[] {
    return (this.getData(NETWORK_INTERFACES_STORAGE_KEY) as string[]) ?? [];
  }

  saveDefaultNetworkAdapter(adapter: string): void {
    if (adapter && typeof adapter === 'string') {
      this.saveData(DEFAULT_NETWORK_INTERFACE_STORAGE_KEY, adapter);
    }
  }

  getDefaultNetworkAdapter(): string {
    const defaultWifiName = process.platform === 'darwin' ? 'en0' : 'Wi-Fi';
    return (this.getData(DEFAULT_NETWORK_INTERFACE_STORAGE_KEY) as string) ?? defaultWifiName;
  }

  saveDefaultDirectory(directoryPath: string): void {
    if (directoryPath && typeof directoryPath === 'string') {
      this.saveData(DEFAULT_DIR_KEY, directoryPath);
    }
  }

  getDefaultDirectory(): string {
    return this.getData(DEFAULT_DIR_KEY) as string;
  }

  saveJoinByQRState(active: boolean = false): void {
    this.saveData(JOIN_BY_QR, active);
  }

  getJoinByQRState(): boolean {
    return (this.getData(JOIN_BY_QR) as boolean) ?? true;
  }

  savePendingRestart(active: boolean = false): void {
    this.saveData(PENDING_SERVER_RESTART, active);
  }

  getPendingRestart(): boolean {
    return (this.getData(PENDING_SERVER_RESTART) as boolean) ?? false;
  }

  saveShowHiddenFiles(enabled: boolean = false): void {
    this.saveData(SHOW_HIDDEN_FILES, enabled);
  }

  getShowHiddenFiles(): boolean {
    return (this.getData(SHOW_HIDDEN_FILES) as boolean) ?? false;
  }
}

export const Storage = new StorageImpl();

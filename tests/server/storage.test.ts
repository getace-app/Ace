const mockData: Record<string, unknown> = {};

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((curr, key) => {
    if (curr && typeof curr === 'object') return (curr as Record<string, unknown>)[key];
    return undefined;
  }, obj);
}

function setNestedValue(obj: Record<string, unknown>, path: string, value: unknown): void {
  const keys = path.split('.');
  let curr = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    if (!(keys[i] in curr) || typeof curr[keys[i]] !== 'object') {
      curr[keys[i]] = {};
    }
    curr = curr[keys[i]] as Record<string, unknown>;
  }
  curr[keys[keys.length - 1]] = value;
}

jest.mock('electron-store', () => {
  return jest.fn().mockImplementation(() => ({
    get: (key: string) => getNestedValue(mockData, key),
    set: (key: string, value: unknown) => setNestedValue(mockData, key, value),
    delete: (key: string) => {
      const keys = key.split('.');
      let curr: Record<string, unknown> = mockData;
      for (let i = 0; i < keys.length - 1; i++) {
        if (!(keys[i] in curr)) return;
        curr = curr[keys[i]] as Record<string, unknown>;
      }
      delete curr[keys[keys.length - 1]];
    },
  }));
});

import { Storage } from '../../src/server/storage';

describe('Storage', () => {
  beforeEach(() => {
    for (const key of Object.keys(mockData)) delete mockData[key];
    delete process.env.ACE_PASSCODE;
  });

  describe('saveData / getData', () => {
    it('stores and retrieves a value', () => {
      Storage.saveData('testKey', 'testValue');
      expect(Storage.getData('testKey')).toBe('testValue');
    });

    it('returns undefined for missing keys', () => {
      expect(Storage.getData('nonexistent')).toBeUndefined();
    });
  });

  describe('passcode', () => {
    it('saves and retrieves a passcode (base64 encoded)', () => {
      Storage.savePasscode('1234');
      expect(Storage.getPasscode()).toBe('1234');
    });

    it('deletes passcode when set to 0000', () => {
      Storage.savePasscode('5678');
      expect(Storage.getPasscode()).toBe('5678');
      Storage.savePasscode('0000');
      expect(Storage.getPasscode()).toBeNull();
    });

    it('returns null when no passcode is stored', () => {
      expect(Storage.getPasscode()).toBeNull();
    });

    it('uses ACE_PASSCODE env variable as custom reset code', () => {
      process.env.ACE_PASSCODE = '9876';
      Storage.savePasscode('1234');
      expect(Storage.getPasscode()).toBe('1234');
      Storage.savePasscode('9876');
      expect(Storage.getPasscode()).toBeNull();
    });

    it('defaults to 0000 as reset code when env variable is not set', () => {
      Storage.savePasscode('5555');
      Storage.savePasscode('0000');
      expect(Storage.getPasscode()).toBeNull();
    });
  });

  describe('default directory', () => {
    it('saves and retrieves a default directory', () => {
      Storage.saveDefaultDirectory('/home/user/files');
      expect(Storage.getDefaultDirectory()).toBe('/home/user/files');
    });

    it('ignores non-string values', () => {
      Storage.saveDefaultDirectory('' as string);
      expect(Storage.getDefaultDirectory()).toBeUndefined();
    });
  });

  describe('network adapters', () => {
    it('saves and retrieves adapters list', () => {
      Storage.saveNetworkAdapters(['en0', 'en1', 'lo0']);
      expect(Storage.getNetworkAdapters()).toEqual(['en0', 'en1', 'lo0']);
    });

    it('returns empty array when none stored', () => {
      expect(Storage.getNetworkAdapters()).toEqual([]);
    });

    it('returns platform-appropriate default adapter', () => {
      const defaultAdapter = Storage.getDefaultNetworkAdapter();
      const expected = process.platform === 'darwin' ? 'en0' : 'Wi-Fi';
      expect(defaultAdapter).toBe(expected);
    });

    it('saves and retrieves a custom default adapter', () => {
      Storage.saveDefaultNetworkAdapter('wlan0');
      expect(Storage.getDefaultNetworkAdapter()).toBe('wlan0');
    });
  });

  describe('access history', () => {
    it('adds and retrieves history records', async () => {
      await Storage.addToAccessHistory({ type: 'download', meta: { agent: 'test' } });
      const history = Storage.getAccessHistory();
      const records = Object.values(history);
      expect(records.length).toBe(1);
      expect(records[0].type).toBe('download');
    });

    it('returns empty object when no history', () => {
      expect(Storage.getAccessHistory()).toEqual({});
    });
  });

  describe('boolean settings', () => {
    it('joinByQR defaults to true', () => {
      expect(Storage.getJoinByQRState()).toBe(true);
    });

    it('saves joinByQR state', () => {
      Storage.saveJoinByQRState(false);
      expect(Storage.getJoinByQRState()).toBe(false);
    });

    it('pendingRestart defaults to false', () => {
      expect(Storage.getPendingRestart()).toBe(false);
    });

    it('showHiddenFiles defaults to false', () => {
      expect(Storage.getShowHiddenFiles()).toBe(false);
    });

    it('saves showHiddenFiles state', () => {
      Storage.saveShowHiddenFiles(true);
      expect(Storage.getShowHiddenFiles()).toBe(true);
    });
  });
});

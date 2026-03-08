# Ace

Access your files across multiple devices seamlessly. Ace is an Electron desktop application that runs a local HTTP server, letting you browse, search, and download files from any device on the same Wi-Fi network.

![Ace — access your files across devices](docs/header-showcase.png)

## Demo

[Watch the demo video](docs/demo.mp4)

## Features

- **Local file sharing** — browse your filesystem from any browser on the network
- **QR code pairing** — scan to connect instantly from a mobile device
- **Passcode protection** — optional basic auth for access control
- **Download history** — track which files were accessed and when
- **Cross-platform** — runs on macOS and Windows

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16+)
- [Yarn](https://classic.yarnpkg.com/) (v1)

### Installation

```bash
git clone https://github.com/getace-app/Ace.git
cd Ace
yarn install
```

### Running

```bash
yarn start
```

For development with logging enabled:

```bash
yarn dev
```

### Building

```bash
yarn build
```

## Project Structure

```
Ace/
├── src/                  # TypeScript source (compiled to dist/)
│   ├── main/             # Electron main process
│   │   ├── index.ts      # App entry point
│   │   ├── config.ts     # Configuration and path constants
│   │   └── ipc-events.ts # IPC event handlers
│   ├── server/           # Express HTTP server
│   │   ├── index.ts      # Server setup and lifecycle
│   │   ├── storage.ts    # Persistent storage (electron-store)
│   │   ├── auth.ts       # Basic auth middleware
│   │   ├── cache.ts      # Response caching middleware
│   │   └── routes/       # API route handlers
│   ├── shared/           # Shared utilities
│   │   ├── logger.ts     # Logging wrapper
│   │   ├── general.ts    # Misc helpers
│   │   ├── network.ts    # IP address and network utils
│   │   └── os-path.ts    # File system utilities
│   ├── preload.ts        # Preload script (contextBridge)
│   └── types.d.ts        # Type declarations for untyped deps
├── tests/                # Jest test suites
│   ├── shared/           # Tests for shared utilities
│   └── server/           # Tests for server modules
├── app/                  # Electron renderer scripts (browser JS)
│   ├── imports.js        # Bridge to contextBridge API
│   ├── index.js          # Main window UI logic
│   └── controls.js       # Control button handlers
├── public/               # Web client (served by Express)
│   ├── *.html            # Web UI pages
│   ├── js/               # Client-side JavaScript
│   ├── css/              # Stylesheets
│   └── res/              # Icons and images
├── views/                # Electron HTML views
│   └── index.html        # Main application window
├── build/                # Electron builder resources (icons)
├── dist/                 # Compiled TypeScript output
├── tsconfig.json
└── package.json
```

## Security & Authentication

By default, Ace runs **without authentication** — anyone on the same network can access your shared files. You can set a 4-digit passcode from the Settings page to enable HTTP Basic Auth.

- **No passcode on fresh install.** The server is open to all devices on the network.
- **Setting a passcode** enables Basic Auth with two built-in accounts: `admin` and `device`, both using the passcode you set.
- **Entering `0000`** as the passcode removes it and disables authentication.
- **Custom reset code:** Set `ACE_PASSCODE` to change the reset code from `0000` to a value of your choice. Entering this value in the passcode field will clear the passcode.

  ```bash
  ACE_PASSCODE=9876 yarn start
  ```

- The passcode is stored locally in an `electron-store` JSON file (`~/.config/ace/ace-store.json` on macOS). It is base64-encoded, **not encrypted** — treat it as plaintext.
- Changing the passcode or network adapter requires an app restart to take effect.

> **Note:** Ace is designed for trusted local networks. Do not expose it to the public internet.

## Testing

```bash
yarn test
```

Tests cover shared utilities (random digits, logger, file system operations) and server modules (storage, authentication, caching). Tests use Jest with ts-jest and mock Electron dependencies so they run without the Electron runtime.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

[MIT](LICENSE)

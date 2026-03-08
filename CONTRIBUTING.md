# Contributing to Ace

Thanks for your interest in contributing! Here's how to get started.

## Getting Started

1. Fork the repository
2. Clone your fork locally
3. Install dependencies: `npm install --legacy-peer-deps`
4. Create a branch for your work: `git checkout -b my-feature`

## Development

Build and run the app:

```bash
npm start
```

Build TypeScript only:

```bash
npm run build:ts
```

## Submitting Changes

1. Keep commits focused and descriptive
2. Make sure the app compiles (`npm run build:ts`) and runs without errors
3. Open a pull request against the `dev` branch
4. Describe what your change does and why

## Reporting Bugs

Open an issue with:

- Steps to reproduce
- Expected behavior
- Actual behavior
- Your OS and version

## Code Style

- TypeScript strict mode is enabled
- Use `const`/`let` over `var`
- Keep functions small and focused

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

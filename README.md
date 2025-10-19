# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Build on macOS (Electron)

Prerequisites:
- Place mac icon at `build/icon.icns`.
- Ensure `build/entitlements.mac.plist` exists (hardened runtime). If missing, create a minimal entitlements file.
- Xcode Command Line Tools installed.

Build (unsigned, for local testing):
```bash
npm ci
npm run build && npm run electron:build
npx electron-builder --mac --universal=false
```
Outputs `.dmg` and `.zip` in `dist/`.

Sign (Developer ID) and Hardened Runtime:
```bash
# Let electron-builder auto-discover your Developer ID cert
export CSC_IDENTITY_AUTO_DISCOVERY=true
# or specify explicitly:
# export CSC_NAME="Developer ID Application: Your Company (TEAMID)"

npx electron-builder --mac dmg,zip
```

Notarize with Apple (recommended):
```bash
# Using App Store Connect API Key
export APPLE_API_KEY_ID=YOUR_KEY_ID
export APPLE_API_ISSUER=YOUR_ISSUER_ID
export APPLE_API_KEY=/absolute/path/to/AuthKey_YOUR_KEY_ID.p8

npx electron-builder --mac dmg,zip
```

Verify locally:
```bash
codesign --verify --deep --strict --verbose=2 "dist/mac/Scratch Project.app"
spctl --verbose=4 --assess --type execute "dist/mac/Scratch Project.app"
```

Notes:
- The installer does not include `data/`. Place `data/` next to the installed app or implement a first-run download.
- Build config lives in `package.json` under `build.mac` (targets `dmg, zip`, hardened runtime enabled).
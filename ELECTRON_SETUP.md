# Electron + React Setup

This project is set up with Electron for desktop app development using React as the renderer process.

## Project Structure

```
├── electron/
│   ├── main.ts              # Main Electron process
│   ├── preload/
│   │   └── index.ts         # Preload script for secure communication
│   └── tsconfig.json        # TypeScript config for Electron
├── src/
│   ├── types/
│   │   └── electron.d.ts    # Type definitions for Electron APIs
│   └── ...                  # React app files
├── scripts/
│   └── build.mjs           # Build script for Electron
├── electron-builder.config.js # Electron Builder configuration
└── package.json
```

## Available Scripts

### Development
```bash
# Start the React development server
npm run dev

# Start the Electron app in development mode
npm run electron:dev
```

### Building
```bash
# Build the React app for production
npm run build

# Build the Electron app (main + preload)
npm run electron:build

# Build everything and preview in Electron
npm run electron:preview

# Build and package the app for distribution
npm run electron:dist
```

### Production
```bash
# Package the app for distribution
npm run electron:pack
```

## Features

- **React + Vite**: Modern React development with Vite
- **TypeScript**: Full TypeScript support for both renderer and main processes
- **Secure Communication**: Uses preload scripts and context isolation
- **Hot Reload**: Development server with hot reload for React
- **React DevTools**: Automatically installs React DevTools in development
- **Cross-platform**: Build for Windows, macOS, and Linux

## Development Workflow

1. Start development with `npm run electron:dev`
2. The React app will be available at `http://localhost:3000`
3. Electron will automatically open and load the React app
4. Changes to React code will hot-reload
5. Changes to Electron main process require restart

## Communication Between Processes

The app uses a secure communication pattern:

### From Renderer to Main (React to Electron)
```typescript
// In React component
window.ipcRenderer.invoke('open-win', '/new-window')
```

### From Main to Renderer (Electron to React)
```typescript
// In main process
win.webContents.send('main-process-message', data)

// In React component
window.ipcRenderer.on('main-process-message', (event, data) => {
  console.log('Received from main:', data)
})
```

## Security

The app follows Electron security best practices:
- Context isolation enabled
- Node integration disabled in renderer
- Preload scripts for secure API exposure
- External links open in default browser

## Building for Distribution

The app uses Electron Builder for packaging:

```bash
npm run electron:dist
```

This will create distributables in the `release/` directory for your platform.

## Customization

- **Window settings**: Edit `electron/main.ts`
- **Build configuration**: Edit `electron-builder.config.js`
- **App metadata**: Edit `package.json`
- **Vite configuration**: Edit `vite.config.ts` 
/**
 * @type {import('electron-builder').Configuration}
 */
module.exports = {
  appId: 'com.laptrinhtrucquan.demo',
  productName: 'Lập Trình Trực Quan',
  directories: {
    output: 'release/${version}',
  },
  files: [
    'dist/**/*',
    'dist-electron/**/*',
    'node_modules/**/*',
    '!data/**',
  ],
  extraFiles: [
    {
      from: 'data-config.json',
      to: 'data-config.json',
    },
  ],
  mac: {
    artifactName: '${productName}_${version}.${ext}',
    target: [
      {
        target: 'default',
        arch: ['x64', 'arm64'],
      },
    ],
  },
  win: {
    target: [
      {
        target: 'nsis',
        arch: ['x64'],
      },
    ],
    artifactName: '${productName}_${version}.${ext}',
  },
  linux: {
    target: [
      {
        target: 'AppImage',
        arch: ['x64'],
      },
    ],
    artifactName: '${productName}_${version}.${ext}',
  },
  nsis: {
    oneClick: false,
    perMachine: false,
    allowToChangeInstallationDirectory: true,
    deleteAppDataOnUninstall: false,
  },
  publish: {
    provider: 'generic',
    url: 'https://example.com/auto-updates',
  },
};

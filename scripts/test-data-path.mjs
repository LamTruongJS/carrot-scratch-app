#!/usr/bin/env node

/**
 * Test script to verify data path resolution
 * Run with: node scripts/test-data-path.mjs
 */

import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');

// Simulate different environments
const scenarios = [
  {
    name: 'Development (current directory)',
    cwd: projectRoot,
    env: { NODE_ENV: 'development' }
  },
  {
    name: 'Production (packaged app)',
    cwd: projectRoot,
    env: { NODE_ENV: 'production' },
    mockResourcesPath: path.join(projectRoot, 'dist-electron', 'main')
  },
  {
    name: 'Production with DATA_DIR',
    cwd: projectRoot,
    env: { NODE_ENV: 'production', DATA_DIR: path.join(projectRoot, 'data') }
  }
];

console.log('🧪 Testing Data Path Resolution\n');

for (const scenario of scenarios) {
  console.log(`📋 ${scenario.name}`);
  
  // Mock process
  const originalCwd = process.cwd;
  const originalEnv = process.env;
  
  process.cwd = () => scenario.cwd;
  process.env = { ...originalEnv, ...scenario.env };
  
  if (scenario.mockResourcesPath) {
    process.resourcesPath = scenario.mockResourcesPath;
  }
  
  try {
    // Import and test DataPathResolver
    const { DataPathResolver } = await import('../dist/utils/DataPathResolver.js');
    const resolver = DataPathResolver.getInstance();
    resolver.initialize();
    
    const basePath = resolver.getBasePath();
    const testImagePath = resolver.getAssetPath('images', 'test.gif');
    
    console.log(`  ✅ Base path: ${basePath}`);
    console.log(`  ✅ Test image path: ${testImagePath}`);
    console.log(`  ✅ Data folder exists: ${require('fs').existsSync(basePath) ? 'Yes' : 'No'}`);
    
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
  }
  
  // Restore
  process.cwd = originalCwd;
  process.env = originalEnv;
  delete process.resourcesPath;
  
  console.log('');
}

console.log('📝 Instructions for deployment:');
console.log('1. Build the app: npm run electron:dist');
console.log('2. Copy the "data" folder to the same directory as the executable');
console.log('3. The app will automatically find and load assets from the data folder');

#!/usr/bin/env node

import path from 'path';
import fs from 'fs';

console.log('=== Asset Path Resolution Test ===');
console.log('Current working directory:', process.cwd());
console.log('Node environment:', process.env.NODE_ENV);

// Check if we're in a packaged app
const resourcesPath = process.resourcesPath;
console.log('Resources path:', resourcesPath);

if (resourcesPath) {
  console.log('Running in packaged app');
  
  // Check various possible locations for data folder
  const candidates = [
    path.join(resourcesPath, 'data'),
    path.join(resourcesPath, 'app.asar.unpacked', 'data'),
    path.join(path.dirname(resourcesPath), 'data'),
    path.join(process.cwd(), 'data')
  ];
  
  console.log('\nChecking data folder candidates:');
  candidates.forEach((candidate, index) => {
    const exists = fs.existsSync(candidate);
    console.log(`${index + 1}. ${candidate} - ${exists ? 'EXISTS' : 'NOT FOUND'}`);
    
    if (exists) {
      // List contents
      try {
        const contents = fs.readdirSync(candidate);
        console.log(`   Contents: ${contents.slice(0, 5).join(', ')}${contents.length > 5 ? '...' : ''}`);
      } catch (err) {
        console.log(`   Error reading contents: ${err.message}`);
      }
    }
  });
} else {
  console.log('Running in development mode');
  
  // Check development paths
  const devCandidates = [
    path.join(process.cwd(), 'data'),
    path.join(process.cwd(), 'public', 'data')
  ];
  
  console.log('\nChecking development data folder candidates:');
  devCandidates.forEach((candidate, index) => {
    const exists = fs.existsSync(candidate);
    console.log(`${index + 1}. ${candidate} - ${exists ? 'EXISTS' : 'NOT FOUND'}`);
  });
}

// Test specific asset files
console.log('\n=== Testing Specific Assets ===');
const testAssets = [
  '67e0db3305b3c8bac3a363b1c428892e.png',
  'bcf454acf82e4504149f7ffe07081dbc.svg'
];

testAssets.forEach(asset => {
  console.log(`\nTesting asset: ${asset}`);
  
  // Try to find this specific asset
  const searchPaths = [
    path.join(process.cwd(), 'data', 'images', asset),
    path.join(process.cwd(), 'public', 'data', 'images', asset)
  ];
  
  if (resourcesPath) {
    searchPaths.push(
      path.join(resourcesPath, 'data', 'images', asset),
      path.join(resourcesPath, 'app.asar.unpacked', 'data', 'images', asset),
      path.join(path.dirname(resourcesPath), 'data', 'images', asset)
    );
  }
  
  searchPaths.forEach((searchPath, index) => {
    const exists = fs.existsSync(searchPath);
    console.log(`  ${index + 1}. ${searchPath} - ${exists ? 'FOUND' : 'NOT FOUND'}`);
  });
});

console.log('\n=== Test Complete ===');

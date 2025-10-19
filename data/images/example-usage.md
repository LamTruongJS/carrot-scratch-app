# How to use this data folder

## For Development
1. Place your assets in the appropriate subdirectories:
   - `images/` - for sprites, costumes, backdrops
   - `videos/` - for video files
   - `sounds/` - for audio files

2. Run the app: `npm run electron:dev`
3. Assets will be loaded from this folder if available, otherwise fallback to CDN

## For Production Deployment
1. Build the app: `npm run electron:dist`
2. Copy this entire `data` folder to the same directory as the executable
3. The app will automatically detect and load assets from the data folder

## Example Structure
```
MyApp/
├── Scratch.exe (or .app on Mac)
├── data/
│   ├── images/
│   │   ├── sprite1.png
│   │   ├── backdrop1.jpg
│   │   └── costume1.svg
│   ├── videos/
│   │   └── intro.mp4
│   └── sounds/
│       ├── sound1.wav
│       └── music.mp3
└── other app files...
```

## Supported File Formats
- **Images**: .png, .jpg, .jpeg, .svg, .gif, .webp
- **Videos**: .mp4, .webm, .ogg, .mov
- **Sounds**: .wav, .mp3, .ogg, .m4a, .aac

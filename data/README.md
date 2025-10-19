# Data Folder Structure

This folder contains external assets for the Scratch Demo Electron application.

## Folder Structure
```
data/
├── images/     # Sprite costumes, backdrops, and other images
├── videos/     # Video assets
└── sounds/     # Audio files (wav, mp3, etc.)
```

## Usage
- Place your asset files in the appropriate subdirectories
- The application will automatically detect and load assets from this folder
- In development, assets fall back to CDN if not found locally
- In production, this folder should be placed next to the executable

## File Naming
- Use descriptive filenames
- Supported formats:
  - Images: .png, .jpg, .jpeg, .svg, .gif
  - Videos: .mp4, .webm, .ogg
  - Sounds: .wav, .mp3, .ogg, .m4a

## Configuration
The application uses `data-config.json` to configure:
- Folder name (default: "data")
- Subdirectory mappings
- Environment variable override (DATA_DIR)

import type { SpriteOfStage, BackdropOfStage } from '@/types';
import type { VariableState } from './variableManager';

export interface ProjectData {
  version: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  sprites: SpriteOfStage[];
  backdrops: BackdropOfStage[];
  spriteBlocks: { [spriteId: string]: any };
  variables?: VariableState;
  selectedSpriteId?: string;
  selectedBackdropId?: string;
  stageConfig?: {
    width: number;
    height: number;
  };
}

export class ProjectManager {
  private static readonly VERSION = '1.0.0';
  private static readonly FILE_EXTENSION = '.scratch';
  private static readonly SB3_EXTENSION = '.sb3';

  // Save project to file
  static saveProject(
    sprites: SpriteOfStage[],
    backdrops: BackdropOfStage[],
    spriteBlocks: { [spriteId: string]: any },
    variables?: VariableState,
    selectedSpriteId?: string,
    selectedBackdropId?: string,
    projectName?: string,
  ): void {
    const timestamp = new Date().toISOString();
    const name =
      projectName || `ScratchProject_${new Date().toLocaleDateString().replace(/\//g, '-')}`;

    const projectData: ProjectData = {
      version: this.VERSION,
      createdAt: timestamp,
      updatedAt: timestamp,
      name,
      sprites,
      backdrops,
      spriteBlocks,
      variables,
      selectedSpriteId,
      selectedBackdropId,
      stageConfig: {
        width: 480,
        height: 360,
      },
    };

    // Create and download file
    const dataStr = JSON.stringify(projectData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${name}${this.FILE_EXTENSION}`;

    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up
    URL.revokeObjectURL(url);
  }

  // Load project from file
  static async loadProject(file: File): Promise<ProjectData> {
    return new Promise((resolve, reject) => {
      if (!file.name.endsWith(this.FILE_EXTENSION) && !file.name.endsWith(this.SB3_EXTENSION)) {
        reject(new Error(`Invalid file type. Expected ${this.FILE_EXTENSION} or ${this.SB3_EXTENSION} file.`));
        return;
      }

      if (file.name.endsWith(this.SB3_EXTENSION)) {
        // Handle .sb3 file (ZIP format)
        this.loadSB3Project(file).then(resolve).catch(reject);
        return;
      }

      // Handle .scratch file (JSON format)
      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          const projectData: ProjectData = JSON.parse(content);

          // Validate project data
          if (!this.validateProjectData(projectData)) {
            reject(new Error('Invalid project file format.'));
            return;
          }

          resolve(projectData);
        } catch {
          reject(new Error('Failed to parse project file.'));
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read project file.'));
      };

      reader.readAsText(file);
    });
  }

  // Load .sb3 project file (ZIP format)
  private static async loadSB3Project(file: File): Promise<ProjectData> {
    try {
      // Read the file as ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();

      // Use JSZip to extract the ZIP file
      const JSZip = (await import('jszip')).default;
      const zip = await JSZip.loadAsync(arrayBuffer);

      // Read project.json from the ZIP
      const projectJsonFile = zip.file('project.json');
      if (!projectJsonFile) {
        throw new Error('project.json not found in .sb3 file');
      }

      const projectJsonContent = await projectJsonFile.async('text');
      const sb3Data = JSON.parse(projectJsonContent);

      // Convert SB3 format to our internal format
      return this.convertSB3ToProjectData(sb3Data, zip);
    } catch (error) {
      throw new Error(`Failed to load .sb3 file: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Convert SB3 format to our internal ProjectData format
  private static async convertSB3ToProjectData(sb3Data: any, zip: any): Promise<ProjectData> {
    const sprites: SpriteOfStage[] = [];
    const backdrops: BackdropOfStage[] = [];
    const spriteBlocks: { [spriteId: string]: any } = {};

    // Process targets (sprites and stage)
    if (sb3Data.targets && Array.isArray(sb3Data.targets)) {
      for (const target of sb3Data.targets) {
        if (target.isStage) {
          // Handle stage/backdrop
          if (target.costumes && Array.isArray(target.costumes)) {
            for (const costume of target.costumes) {
              const backdrop: BackdropOfStage = {
                id: costume.assetId || `backdrop_${Date.now()}_${Math.random()}`,
                name: costume.name || 'Backdrop',
                image: await this.extractAssetFromZip(zip, costume.md5ext),
                category: [],
                idForStage: costume.assetId || `backdrop_${Date.now()}_${Math.random()}`,
              };
              backdrops.push(backdrop);
            }
          }
        } else {
          // Handle sprite
          const sprite: SpriteOfStage = {
            idForStage: target.id || `sprite_${Date.now()}_${Math.random()}`,
            name: target.name || 'Sprite',
            x: target.x || 0,
            y: target.y || 0,
            angle: target.direction || 90,
            size: target.size || 100,
            visible: target.visible !== false,
            costumes: [],
            sounds: [],
            // Required properties with defaults
            id: target.id || `sprite_${Date.now()}_${Math.random()}`,
            category: [],
            currentCostumes: { id: '', name: '', url: '', format: '' },
            rotation: target.direction || 90,
            show: target.visible !== false,
            screenX: target.x || 0,
            screenY: target.y || 0,
            effects: {
              color: 0,
              fisheye: 0,
              whirl: 0,
              pixelate: 0,
              mosaic: 0,
              brightness: 0,
              ghost: 0,
            },
            layer: 0,
            message: '',
            messageType: null,
          };

          // Process costumes
          if (target.costumes && Array.isArray(target.costumes)) {
            for (const costume of target.costumes) {
              const costumeData = {
                id: costume.assetId || `costume_${Date.now()}_${Math.random()}`,
                name: costume.name || 'Costume',
                url: await this.extractAssetFromZip(zip, costume.md5ext),
                format: costume.dataFormat || 'png',
              };
              sprite.costumes.push(costumeData);
            }
          }

          // Process sounds
          if (target.sounds && Array.isArray(target.sounds)) {
            for (const sound of target.sounds) {
              const soundData = {
                id: sound.assetId || `sound_${Date.now()}_${Math.random()}`,
                name: sound.name || 'Sound',
                url: await this.extractAssetFromZip(zip, sound.md5ext),
                tags: [],
                isSelected: false,
              };
              sprite.sounds.push(soundData);
            }
          }

          // Process blocks
          if (target.blocks) {
            spriteBlocks[sprite.idForStage] = target.blocks;
          }

          sprites.push(sprite);
        }
      }
    }

    // Create project data
    const projectData: ProjectData = {
      version: this.VERSION,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      name: sb3Data.meta?.title || 'Imported SB3 Project',
      sprites,
      backdrops,
      spriteBlocks,
      selectedSpriteId: sprites.length > 0 ? sprites[0].idForStage : undefined,
      selectedBackdropId: backdrops.length > 0 ? backdrops[0].id : undefined,
      stageConfig: {
        width: 480,
        height: 360,
      },
    };

    return projectData;
  }

  // Extract asset from ZIP file
  private static async extractAssetFromZip(zip: any, md5ext: string): Promise<string> {
    try {
      const assetFile = zip.file(md5ext);
      if (!assetFile) {
        console.warn(`Asset not found: ${md5ext}`);
        return '';
      }

      const blob = await assetFile.async('blob');
      return URL.createObjectURL(blob);
    } catch (error) {
      console.warn(`Failed to extract asset ${md5ext}:`, error);
      return '';
    }
  }

  // Validate project data structure
  private static validateProjectData(data: any): data is ProjectData {
    return (
      data &&
      typeof data === 'object' &&
      typeof data.version === 'string' &&
      Array.isArray(data.sprites) &&
      Array.isArray(data.backdrops) &&
      typeof data.spriteBlocks === 'object'
    );
  }

  // Export project as JSON string (for debugging or API)
  static exportProjectAsString(
    sprites: SpriteOfStage[],
    backdrops: BackdropOfStage[],
    spriteBlocks: { [spriteId: string]: any },
    variables?: VariableState,
    selectedSpriteId?: string,
    selectedBackdropId?: string,
    projectName?: string,
  ): string {
    const timestamp = new Date().toISOString();
    const name = projectName || `ScratchProject_${timestamp}`;

    const projectData: ProjectData = {
      version: this.VERSION,
      createdAt: timestamp,
      updatedAt: timestamp,
      name,
      sprites,
      backdrops,
      spriteBlocks,
      variables,
      selectedSpriteId,
      selectedBackdropId,
    };

    return JSON.stringify(projectData, null, 2);
  }

  // Create a backup of current project state
  static createBackup(
    sprites: SpriteOfStage[],
    backdrops: BackdropOfStage[],
    spriteBlocks: { [spriteId: string]: any },
    variables?: VariableState,
  ): string {
    const backup = {
      timestamp: new Date().toISOString(),
      data: {
        sprites,
        backdrops,
        spriteBlocks,
        variables,
      },
    };

    return JSON.stringify(backup);
  }

  // Restore from backup
  static restoreFromBackup(backupString: string): {
    sprites: SpriteOfStage[];
    backdrops: BackdropOfStage[];
    spriteBlocks: { [spriteId: string]: any };
    variables?: VariableState;
  } {
    const backup = JSON.parse(backupString);
    return backup.data;
  }
}

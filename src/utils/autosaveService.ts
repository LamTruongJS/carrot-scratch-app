import type { ProjectData } from './ProjectManager';
import type { VariableState } from './variableManager';
import type { SpriteOfStage, BackdropOfStage } from '@/types';

export interface AutosaveData {
  version: string;
  timestamp: string;
  spriteBlocks: { [spriteId: string]: any };
  sprites: SpriteOfStage[];
  backdrops: BackdropOfStage[];
  variables?: VariableState;
  selectedSpriteId?: string;
  selectedBackdropId?: string;
  projectName?: string;
}

const AUTOSAVE_KEY = 'scratch-autosave';
const AUTOSAVE_VERSION = '1.0.0';

class AutosaveService {
  /**
   * Save project data to localStorage
   */
  save(data: AutosaveData): boolean {
    try {
      const autosaveData: AutosaveData = {
        ...data,
        version: AUTOSAVE_VERSION,
        timestamp: new Date().toISOString(),
      };

      const jsonString = JSON.stringify(autosaveData);
      localStorage.setItem(AUTOSAVE_KEY, jsonString);
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        console.warn('⚠️ Autosave: localStorage quota exceeded');
        return false;
      }
      console.error('❌ Autosave: Failed to save:', error);
      return false;
    }
  }

  /**
   * Load autosaved data from localStorage
   */
  load(): AutosaveData | null {
    try {
      const saved = localStorage.getItem(AUTOSAVE_KEY);
      if (!saved) {
        return null;
      }

      const data: AutosaveData = JSON.parse(saved);

      // Validate data structure
      if (!this.validateData(data)) {
        console.warn('⚠️ Autosave: Invalid data structure, clearing autosave');
        this.clear();
        return null;
      }

      return data;
    } catch (error) {
      console.error('❌ Autosave: Failed to load:', error);
      this.clear();
      return null;
    }
  }

  /**
   * Clear autosaved data
   */
  clear(): void {
    try {
      localStorage.removeItem(AUTOSAVE_KEY);
    } catch (error) {
      console.error('❌ Autosave: Failed to clear:', error);
    }
  }

  /**
   * Check if autosave data exists
   */
  exists(): boolean {
    return localStorage.getItem(AUTOSAVE_KEY) !== null;
  }

  /**
   * Validate autosave data structure
   */
  private validateData(data: any): data is AutosaveData {
    return (
      data &&
      typeof data === 'object' &&
      typeof data.version === 'string' &&
      typeof data.timestamp === 'string' &&
      typeof data.spriteBlocks === 'object' &&
      Array.isArray(data.sprites) &&
      Array.isArray(data.backdrops)
    );
  }

  /**
   * Convert ProjectData to AutosaveData
   */
  fromProjectData(
    projectData: ProjectData,
    selectedSpriteId?: string,
    selectedBackdropId?: string,
  ): AutosaveData {
    return {
      version: AUTOSAVE_VERSION,
      timestamp: new Date().toISOString(),
      spriteBlocks: projectData.spriteBlocks,
      sprites: projectData.sprites,
      backdrops: projectData.backdrops,
      variables: projectData.variables,
      selectedSpriteId: selectedSpriteId || projectData.selectedSpriteId,
      selectedBackdropId: selectedBackdropId || projectData.selectedBackdropId,
      projectName: projectData.name,
    };
  }

  /**
   * Convert AutosaveData to ProjectData
   */
  toProjectData(data: AutosaveData): ProjectData {
    return {
      version: data.version || '1.0.0',
      createdAt: data.timestamp,
      updatedAt: data.timestamp,
      name: data.projectName || 'Untitled Project',
      sprites: data.sprites,
      backdrops: data.backdrops,
      spriteBlocks: data.spriteBlocks,
      variables: data.variables,
      selectedSpriteId: data.selectedSpriteId,
      selectedBackdropId: data.selectedBackdropId,
      stageConfig: {
        width: 480,
        height: 360,
      },
    };
  }
}

// Export singleton instance
export const autosaveService = new AutosaveService();


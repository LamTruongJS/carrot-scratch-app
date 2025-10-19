import type { SpriteOfStage } from '@/types';

export class SpriteDefaultsManager {
  private static instance: SpriteDefaultsManager;
  private defaultProperties = new Map<string, Partial<SpriteOfStage>>();

  static getInstance() {
    if (!SpriteDefaultsManager.instance) {
      SpriteDefaultsManager.instance = new SpriteDefaultsManager();
    }
    return SpriteDefaultsManager.instance;
  }

  storeDefaults(sprite: SpriteOfStage) {
    this.defaultProperties.set(sprite.idForStage, {
      x: 0,
      y: 0,
      angle: 90,
      size: 100,
      visible: true,
      currentCostumes: sprite.currentCostumes,
      costumes: sprite.costumes,
      effects: {
        color: 0,
        fisheye: 0,
        whirl: 0,
        pixelate: 0,
        mosaic: 0,
        brightness: 0,
        ghost: 0,
      },
      layer: 1,
      rotationStyle: 'all around' as const,
      message: '',
      messageType: null,
      isMoving: false,
      // Sound defaults
      volume: 100,
      pitch: 0,
      pan: 0,
    });
  }

  getDefaults(spriteId: string) {
    return this.defaultProperties.get(spriteId);
  }

  removeDefaults(spriteId: string) {
    this.defaultProperties.delete(spriteId);
  }

  resetSpriteToDefaults(spriteId: string, fallbackSprite: SpriteOfStage) {
    const defaults = this.getDefaults(spriteId);

    if (defaults) {
      return { ...fallbackSprite, ...defaults, isMoving: false };
    }

    // Fallback defaults
    return {
      ...fallbackSprite,
      x: 0,
      y: 0,
      angle: 90,
      size: 100,
      visible: true,
      costumes: fallbackSprite.costumes,
      currentCostumes: fallbackSprite.currentCostumes,
      effects: {
        color: 0,
        fisheye: 0,
        whirl: 0,
        pixelate: 0,
        mosaic: 0,
        brightness: 0,
        ghost: 0,
      },
      layer: 1,
      rotationStyle: 'all around' as const,
      message: '',
      messageType: null,
      isMoving: false,
    };
  }
}

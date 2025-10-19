import { store, type RootState } from '@/store';
import type { SpriteOfStage, Sprite, RotationStyle } from '@/types';
import { getVariableState, getGlobalVariables, getSpriteVariables } from './variableManager';

export const clampToStage = (x: number, y: number): { x: number; y: number } => {
  const clampedX = Math.max(-240, Math.min(240, Number.isFinite(x) ? x : 0));
  const clampedY = Math.max(-180, Math.min(180, Number.isFinite(y) ? y : 0));
  return { x: clampedX, y: clampedY };
};

export const getDefaultSprite = (sprite: Sprite, idForStage: string): SpriteOfStage => ({
  ...sprite,
  x: 0,
  y: 0,
  angle: 90,
  show: true,
  isMoving: false,
  visible: true,
  size: 100,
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
  message: '',
  messageType: null,
  backdrop: 'null',
  rotation: 0,
  width: 64,
  height: 64,
  screenX: 0,
  screenY: 0,
  idForStage,
  rotationStyle: 'all around' as RotationStyle,
  visualAngle: 90, // Also set visualAngle to 90 for consistency
});

export const getCostumeOptions = (): [string, string][] => {
  try {
    const state: RootState = store.getState();
    const selectedSprite = state?.sprite?.selectedSprite;

    if (!selectedSprite?.costumes?.length) {
      return [['no costumes', 'none']] as [string, string][];
    }

    return selectedSprite.costumes.map((costume) => [costume.name, costume.id] as [string, string]);
  } catch (error) {
    console.warn('Error getting costume options:', error);
    return [['no costumes', 'none']] as [string, string][];
  }
};

export const getBackdropOptions = (): [string, string][] => {
  try {
    const state: RootState = store.getState();
    const backdropOfStage = state?.backdrop?.backdropOfStage;

    if (!backdropOfStage || !backdropOfStage.length) {
      return [['backdrop 1', 'none']] as [string, string][];
    }

    return backdropOfStage.map((item) => [item.name, item.idForStage] as [string, string]);
  } catch (error) {
    console.warn('Error getting backdrop options:', error);
    return [['backdrop 1', 'none']] as [string, string][];
  }
};

export const getSoundOptions = (): [string, string][] => {
  try {
    const state: RootState = store.getState();
    const selectedSprite = state?.sprite?.selectedSprite;

    if (!selectedSprite?.sounds?.length) {
      return [['no sound', 'none']] as [string, string][];
    }
    return selectedSprite.sounds.map((sound) => [sound.name, sound.id] as [string, string]);
  } catch (error) {
    console.warn('Error getting sound options:', error);
    return [['no sound', 'none']] as [string, string][];
  }
};

export const getSpriteOptions = (): [string, string][] => {
  try {
    const state: RootState = store.getState();
    const spritesOfStage = state?.sprite?.spritesOfStage;
    const selectedSprite = state?.sprite?.selectedSprite;

    if (!spritesOfStage || !spritesOfStage.length) {
      return [
        ['mouse-pointer', 'mouse-pointer'],
        ['edge', 'edge']
      ] as [string, string][];
    }

    // Create base options
    const options: [string, string][] = [
      ['mouse-pointer', 'mouse-pointer'],
      ['edge', 'edge']
    ];

    // Add sprites that are visible and not the current sprite
    spritesOfStage.forEach(sprite => {
      if (sprite.visible && sprite.idForStage !== selectedSprite?.idForStage) {
        options.push([sprite.name, sprite.idForStage]);
      }
    });

    return options;
  } catch (error) {
    console.warn('Error getting sprite options:', error);
    return [
      ['mouse-pointer', 'mouse-pointer'],
      ['edge', 'edge']
    ] as [string, string][];
  }
};

export const generateUniqueName = (baseName: string, existingNames: string[]): string => {
  const trimmedBaseName = baseName.trim();

  // If base name doesn't exist, return it as is
  if (!existingNames.some((name) => name.trim() === trimmedBaseName)) {
    return trimmedBaseName;
  }

  // Generate suffix letters: a, b, c, ..., z, aa, bb, cc, ...
  const generateLetterSuffix = (index: number): string => {
    const alphabet = 'abcdefghijklmnopqrstuvwxyz';
    if (index < 26) {
      return alphabet[index];
    } else {
      // For index >= 26, repeat letters: aa, bb, cc, etc.
      const letterIndex = index % 26;
      const repeatCount = Math.floor(index / 26) + 1;
      return alphabet[letterIndex].repeat(repeatCount);
    }
  };

  // Try letter suffixes first (a-z, aa-zz, aaa-zzz, etc.)
  let suffixIndex = 0;
  let candidateName: string;

  // Try up to a reasonable limit for letter suffixes (e.g., up to zzz would be around 18278)
  const maxLetterSuffixes = 702; // This covers a-z, aa-zz (26 + 26*26 = 702)

  while (suffixIndex < maxLetterSuffixes) {
    const suffix = generateLetterSuffix(suffixIndex);
    candidateName = `${trimmedBaseName}-${suffix}`;

    if (!existingNames.some((name) => name.trim() === candidateName)) {
      return candidateName;
    }

    suffixIndex++;
  }

  // If we exhausted letter suffixes, switch to numbers
  let numberSuffix = 1;
  do {
    candidateName = `${trimmedBaseName}-${numberSuffix}`;
    numberSuffix++;
  } while (existingNames.some((name) => name.trim() === candidateName));
  return candidateName;
};

export const getVariableOptions = (): [string, string][] => {
  try {
    const state: RootState = store.getState();
    const selectedSprite = state?.sprite?.selectedSprite;
    const variableState = getVariableState();

    if (!variableState) {
      return [['my variable', 'my variable']] as [string, string][];
    }

    const options: [string, string][] = [];

    // Add sprite-specific variables first (higher priority)
    if (selectedSprite?.idForStage) {
      const spriteVars = getSpriteVariables(selectedSprite.idForStage);
      spriteVars.forEach(variable => {
        if (variable.type === 'variable') {
          options.push([variable.name, variable.name]);
        }
      });
    }

    // Add global variables
    const globalVars = getGlobalVariables();
    globalVars.forEach(variable => {
      if (variable.type === 'variable') {
        // Only add if not already added (sprite variables take priority)
        if (!options.some(option => option[1] === variable.name)) {
          options.push([variable.name, variable.name]);
        }
      }
    });

    // If no variables exist, return default
    if (options.length === 0) {
      return [['my variable', 'my variable']] as [string, string][];
    }

    return options;
  } catch (error) {
    console.warn('Error getting variable options:', error);
    return [['my variable', 'my variable']] as [string, string][];
  }
};

export const getListOptions = (): [string, string][] => {
  try {
    const state: RootState = store.getState();
    const selectedSprite = state?.sprite?.selectedSprite;
    const variableState = getVariableState();

    if (!variableState) {
      return [['my list', 'my list']] as [string, string][];
    }

    const options: [string, string][] = [];

    // Add sprite-specific lists first (higher priority)
    if (selectedSprite?.idForStage) {
      const spriteVars = getSpriteVariables(selectedSprite.idForStage);
      spriteVars.forEach(variable => {
        if (variable.type === 'list') {
          options.push([variable.name, variable.name]);
        }
      });
    }

    // Add global lists
    const globalVars = getGlobalVariables();
    globalVars.forEach(variable => {
      if (variable.type === 'list') {
        // Only add if not already added (sprite lists take priority)
        if (!options.some(option => option[1] === variable.name)) {
          options.push([variable.name, variable.name]);
        }
      }
    });

    // If no lists exist, return default
    if (options.length === 0) {
      return [['my list', 'my list']] as [string, string][];
    }

    return options;
  } catch (error) {
    console.warn('Error getting list options:', error);
    return [['my list', 'my list']] as [string, string][];
  }
};
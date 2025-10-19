import type { Sprite, SpriteOfStage } from '@/types';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { nanoid } from 'nanoid';

interface SpriteState {
  sprites: Sprite[];
  spritesOfStage: SpriteOfStage[];
  selectedSprite: SpriteOfStage | null;
}

const initialState: SpriteState = {
  sprites: [],
  spritesOfStage: [],
  selectedSprite: {
    id: '',
    name: '',
    category: [],
    costumes: [],
    currentCostumes: {
      name: '',
      id: '',
      url: '',
      format: '',
    },
    sounds: [],
    currentSound: {
      id: '',
      name: '',
      url: '',
      duration: 0,
      format: '',
    },
    x: 0,
    y: 0,
    angle: 90, // Changed from 0 to 90 (Scratch default - pointing up)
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
    rotationStyle: 'all around',
    backdrop: 'null',
    rotation: 0,
    width: 64,
    height: 64,
    screenX: 0,
    screenY: 0,
    idForStage: '',
  },
};

const spriteSlice = createSlice({
  name: 'sprite',
  initialState,
  reducers: {
    setAllSprites: (state, action: PayloadAction<Sprite[]>) => {
      state.sprites = action.payload;
    },

    // Set sprites on stage (for loading projects)
    setSpritesOfStage: (state, action: PayloadAction<SpriteOfStage[]>) => {
      state.spritesOfStage = action.payload;
    },

    // Clear all sprites from stage
    clearSpritesOfStage: (state) => {
      state.spritesOfStage = [];
      state.selectedSprite = null;
    },

    removeSpriteFromStage: (state, action: PayloadAction<string>) => {
      // Tìm index của sprite bị xóa
      const removedIndex = state.spritesOfStage.findIndex(
        (sprite) => sprite.idForStage === action.payload,
      );

      // Remove sprite
      state.spritesOfStage = state.spritesOfStage.filter(
        (sprite) => sprite.idForStage !== action.payload,
      );

      // Auto-select logic nếu sprite bị xóa đang được selected
      if (state.selectedSprite?.idForStage === action.payload) {
        if (state.spritesOfStage.length > 0) {
          // Ưu tiên sprite bên trái, sau đó bên phải
          const newIndex = removedIndex > 0 ? removedIndex - 1 : 0;
          state.selectedSprite = state.spritesOfStage[newIndex];
        } else {
          state.selectedSprite = null;
        }
      }
    },

    addSpriteToStage: (state, action: PayloadAction<SpriteOfStage>) => {
      if (state.spritesOfStage.some((sprite) => sprite.idForStage === action.payload.idForStage))
        return;

      // Ensure sounds array exists and has proper IDs
      const newSprite: SpriteOfStage = {
        ...action.payload,
        sounds: action.payload.sounds?.map((item) => ({
          ...item,
          id: item.id || nanoid(),
        })) || [],
        costumes: action.payload.costumes?.map((item) => ({
          ...item,
          id: item.id || nanoid(),
        })) || [],
      };

      // Set current sound and costume if not already set
      if (!newSprite.currentSound && newSprite.sounds.length > 0) {
        newSprite.currentSound = newSprite.sounds[0];
      }
      if (!newSprite.currentCostumes && newSprite.costumes.length > 0) {
        newSprite.currentCostumes = newSprite.costumes[0];
      }

      state.spritesOfStage.push(newSprite);
    },

    setSelectedSprite: (state, action: PayloadAction<SpriteOfStage>) => {
      state.selectedSprite = { ...action.payload };
    },

    updateSpriteSelected: (
      state,
      action: PayloadAction<{ id: string; update: Partial<SpriteOfStage> }>,
    ) => {
      const { id, update } = action.payload;
      state.spritesOfStage = state.spritesOfStage.map((sprite) =>
        sprite.idForStage === id ? { ...sprite, ...update } : sprite,
      );

      if (state.selectedSprite && state.selectedSprite.idForStage === id) {
        state.selectedSprite = {
          ...state.selectedSprite,
          ...update,
        };
      }
    },

    // Duplicate sprite (for clone feature)
    duplicateSprite: (
      state,
      action: PayloadAction<{ originalId: string; newSprite: SpriteOfStage }>,
    ) => {
      const { newSprite } = action.payload;
      state.spritesOfStage.push(newSprite);
    },

    // Add uploaded sprite to library
    addUploadedSprite: (state, action: PayloadAction<Sprite>) => {
      state.sprites.push(action.payload);
    },

    // Reset all sprite data (for new project)
    resetSprites: (state) => {
      state.spritesOfStage = [];
      state.selectedSprite = null;
    },
  },
});

export const {
  setAllSprites,
  setSpritesOfStage,
  clearSpritesOfStage,
  removeSpriteFromStage,
  addSpriteToStage,
  setSelectedSprite,
  updateSpriteSelected,
  duplicateSprite,
  addUploadedSprite,
  resetSprites,
} = spriteSlice.actions;

export default spriteSlice.reducer;

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ProjectData } from '@/utils/ProjectManager';

interface SpriteBlocks {
  [spriteId: string]: any; // Blockly workspace serialization data
}

interface SpriteBlocksState {
  blocks: SpriteBlocks;
  projectName?: string;
  lastSaved?: string;
  isModified: boolean;
}

const initialState: SpriteBlocksState = {
  blocks: {},
  isModified: false,
};

interface UpdateSpriteBlocksPayload {
  spriteId: string;
  blocks: any;
}

interface LoadProjectPayload {
  projectData: ProjectData;
}

export const spriteBlocksSlice = createSlice({
  name: 'spriteBlocks',
  initialState,
  reducers: {
    // Update blocks for a specific sprite
    updateSpriteBlocks: (state, action: PayloadAction<UpdateSpriteBlocksPayload>) => {
      const { spriteId, blocks } = action.payload;
      if (blocks === null || blocks === undefined) {
        delete state.blocks[spriteId];
      } else {
        state.blocks[spriteId] = blocks;
      }
      state.isModified = true;
    },

    // Clear blocks for a specific sprite
    clearSpriteBlocks: (state, action: PayloadAction<string>) => {
      const spriteId = action.payload;
      delete state.blocks[spriteId];
      state.isModified = true;
    },

    // Clear all blocks
    clearAllBlocks: (state) => {
      state.blocks = {};
      state.isModified = true;
    },

    // Load project data
    loadProject: (state, action: PayloadAction<LoadProjectPayload>) => {
      const { projectData } = action.payload;
      state.blocks = projectData.spriteBlocks;
      state.projectName = projectData.name;
      state.lastSaved = projectData.updatedAt;
      state.isModified = false;
    },

    // Remove sprite blocks when sprite is deleted
    removeSpriteBlocks: (state, action: PayloadAction<string>) => {
      const spriteId = action.payload;
      delete state.blocks[spriteId];
      state.isModified = true;
    },

    // Duplicate sprite blocks (for clone feature)
    duplicateSpriteBlocks: (
      state,
      action: PayloadAction<{ fromSpriteId: string; toSpriteId: string }>,
    ) => {
      const { fromSpriteId, toSpriteId } = action.payload;
      if (state.blocks[fromSpriteId]) {
        state.blocks[toSpriteId] = JSON.parse(JSON.stringify(state.blocks[fromSpriteId]));
        state.isModified = true;
      }
    },

    // Mark project as saved
    markProjectSaved: (state, action: PayloadAction<{ projectName?: string }>) => {
      state.isModified = false;
      state.lastSaved = new Date().toISOString();
      if (action.payload.projectName) {
        state.projectName = action.payload.projectName;
      }
    },

    // Set project name
    setProjectName: (state, action: PayloadAction<string>) => {
      state.projectName = action.payload;
      state.isModified = true;
    },

    // Reset project state
    resetProject: (state) => {
      state.blocks = {};
      state.projectName = undefined;
      state.lastSaved = undefined;
      state.isModified = false;
    },
  },
});

export const {
  updateSpriteBlocks,
  clearSpriteBlocks,
  clearAllBlocks,
  loadProject,
  removeSpriteBlocks,
  duplicateSpriteBlocks,
  markProjectSaved,
  setProjectName,
  resetProject,
} = spriteBlocksSlice.actions;

export default spriteBlocksSlice.reducer;

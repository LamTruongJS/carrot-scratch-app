import type { Backdrop, BackdropOfStage } from '@/types';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface BackdropState {
  backdrops: Backdrop[];
  backdropOfStage: BackdropOfStage[];
  selectedBackdrop: BackdropOfStage | null;
}

const initialState: BackdropState = {
  backdrops: [],
  backdropOfStage: [],
  selectedBackdrop: null,
};

const backdropSlice = createSlice({
  name: 'backdrop',
  initialState,
  reducers: {
    setAllBackdrop: (state, action: PayloadAction<Backdrop[]>) => {
      state.backdrops = action.payload;
    },

    // Set backdrops on stage (for loading projects)
    setBackdropsOfStage: (state, action: PayloadAction<BackdropOfStage[]>) => {
      state.backdropOfStage = action.payload;
    },

    // Clear all backdrops from stage
    clearBackdropsOfStage: (state) => {
      state.backdropOfStage = [];
      state.selectedBackdrop = null;
    },

    removeBackdropFromStage: (state, action: PayloadAction<BackdropOfStage>) => {
      state.backdropOfStage = state.backdropOfStage.filter(
        (backdrop) => backdrop.idForStage !== action.payload.idForStage,
      );

      // If removed backdrop was selected, clear selection or select first available
      if (state.selectedBackdrop?.idForStage === action.payload.idForStage) {
        state.selectedBackdrop = state.backdropOfStage.length > 0 ? state.backdropOfStage[0] : null;
      }
    },

    addBackdropToStage: (state, action: PayloadAction<BackdropOfStage>) => {
      if (
        state.backdropOfStage.some((backdrop) => backdrop.idForStage === action.payload.idForStage)
      )
        return;
      state.backdropOfStage.push(action.payload);
    },

    setSelectedBackdrop: (state, action: PayloadAction<BackdropOfStage>) => {
      state.selectedBackdrop = { ...action.payload };
    },

    updateSelectedBackdrop: (
      state,
      action: PayloadAction<{ id: string; update: Partial<BackdropOfStage> }>,
    ) => {
      const { id, update } = action.payload;

      // // Update in backdropOfStage array
      // state.backdropOfStage = state.backdropOfStage.map((backdrop) =>
      //   backdrop.idForStage === id ? { ...backdrop, ...update } : backdrop,
      // );

      // Update selected backdrop if it matches
      if (state.selectedBackdrop && state.selectedBackdrop.idForStage === id) {
        state.selectedBackdrop = {
          ...state.selectedBackdrop,
          ...update,
        };
      }
    },

    // Update backdrop by ID (more flexible)
    updateBackdropById: (
      state,
      action: PayloadAction<{ id: string; update: Partial<BackdropOfStage> }>,
    ) => {
      const { id, update } = action.payload;
      const backdropIndex = state.backdropOfStage.findIndex(
        (backdrop) => backdrop.idForStage === id,
      );

      if (backdropIndex !== -1) {
        state.backdropOfStage[backdropIndex] = {
          ...state.backdropOfStage[backdropIndex],
          ...update,
        };

        // Update selected if it's the same backdrop
        if (state.selectedBackdrop?.idForStage === id) {
          state.selectedBackdrop = {
            ...state.selectedBackdrop,
            ...update,
          };
        }
      }
    },

    // Add uploaded backdrop to library
    addUploadedBackdrop: (state, action: PayloadAction<Backdrop>) => {
      state.backdrops.push(action.payload);
    },

    // Reset all backdrop data (for new project)
    resetBackdrops: (state) => {
      state.backdropOfStage = [];
      state.selectedBackdrop = null;
    },
  },
});

export const {
  setAllBackdrop,
  setBackdropsOfStage,
  clearBackdropsOfStage,
  removeBackdropFromStage,
  addBackdropToStage,
  setSelectedBackdrop,
  updateSelectedBackdrop,
  updateBackdropById,
  addUploadedBackdrop,
  resetBackdrops,
} = backdropSlice.actions;

export default backdropSlice.reducer;

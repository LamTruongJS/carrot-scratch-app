import { combineReducers } from '@reduxjs/toolkit';
import spriteReducer from './slices/spriteSlice';
import backdropReducer from './slices/backdropSlice';
import spriteBlocksReducer from './slices/spriteBlocksSlice';
import tutorialReducer from './slices/tutorialSlice';

const rootReducer = combineReducers({
  sprite: spriteReducer,
  backdrop: backdropReducer,
  spriteBlocks: spriteBlocksReducer,
  tutorial: tutorialReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;

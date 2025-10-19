import { defineMotionBlocks } from './blocks/motion_blocks';
import { defineControlBlocks } from './blocks/control_blocks';
import { defineSensingBlocks } from './blocks/sensing_blocks';
import { defineSoundBlocks } from './blocks/sound_blocks';
import { defineLooksBlocks } from './blocks/looks_blocks';
import { defineEventBlocks } from './blocks/event_blocks';
import { defineVariablesBlocks } from './blocks/variables_blocks';
import { createMotionToolbox } from './toolboxes/motion_toolbox';
import { createLooksToolbox } from './toolboxes/looks_toolbox';
import { createEventToolbox } from './toolboxes/event_toolbox';
import { createControlToolbox } from './toolboxes/control_toolbox';
import { createVariablesToolbox } from './toolboxes/variables_toolbox';
import { defineMotionGenerators } from './generators/motion_generators';
import { defineLooksGenerators } from './generators/looks_generators';
import { defineEventGenerators } from './generators/event_generators';
import { defineControlGenerators } from './generators/control_generations';
import { defineVariablesGenerators } from './generators/variables_generators';
import { defineOperatorBlocks } from './blocks/operator_blocks';
import { defineOperatorGenerators } from './generators/operator_generations';
import { defineSoundGenerators } from './generators/sound_generations';
import { defineSensingGenerators } from './generators/sensing_generations';

// Export all block definitions
export {
  defineMotionBlocks,
  defineControlBlocks,
  defineSensingBlocks,
  defineSoundBlocks,
  defineLooksBlocks,
  defineEventBlocks,
  defineVariablesBlocks,
  defineMotionGenerators,
  createMotionToolbox,
  createLooksToolbox,
  defineLooksGenerators,
  createEventToolbox,
  defineEventGenerators,
  defineControlGenerators,
  createControlToolbox,
  createVariablesToolbox,
  defineVariablesGenerators,
};

// Export utilities
export {
  blockToCommand,
  getBlocksFromWorkspace,
  applyCustomStyles,
  cleanupCustomStyles,
  createWheelZoomPreventer,
  workspaceUtils,
} from './utils';

// Export constants and configurations
export { BLOCK_COLORS, WORKSPACE_CONFIG, CUSTOM_STYLES } from './constants';
export { createToolboxConfig } from './toolbox';

import type { Translations } from '@/contexts/i18nContext';

// Convenience function to define all blocks
export const defineAllBlocks = (t?: Translations, currentSpriteId?: string) => {
  defineMotionBlocks(t); // Init motion blocks
  defineControlBlocks(t); // Init control blocks
  defineSensingBlocks(t); // Init sensing blocks
  defineSoundBlocks(t); // Init sound blocks
  defineLooksBlocks(t); // Init looks blocks
  defineEventBlocks(t); // Init event blocks
  defineVariablesBlocks(t, currentSpriteId); // Init variables blocks
  defineOperatorBlocks(t); // Init operator blocks
  defineMotionGenerators(); // Init motion generators
  defineLooksGenerators(); // Init looks generators
  defineEventGenerators(); // Init event generators
  defineControlGenerators(); // Init control generators
  defineVariablesGenerators(); // Init variables generators
  defineOperatorGenerators(); // Init operator generators
  defineSoundGenerators(); // Init sound generators
  defineSensingGenerators(); // Init sensing generators
};

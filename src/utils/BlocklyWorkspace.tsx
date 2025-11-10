import React, { useEffect, useRef } from 'react';
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import 'blockly/blocks';

import {
  defineAllBlocks,
  getBlocksFromWorkspace,
  applyCustomStyles,
  cleanupCustomStyles,
  createWheelZoomPreventer,
  WORKSPACE_CONFIG,
  createToolboxConfig,
  blockToCommand,
  workspaceUtils,
} from '../components/blockly-custom';
import { getSpriteOptions, getVariableOptions, getListOptions } from './index';
import { useI18n } from '@/contexts/i18nContext';
import { stopManager } from './stopManager';
import SpritePreview from '@/components/SpritePreview';
import { useSelectedSprite } from '@/hooks/redux';
import { useVariables } from '@/hooks/useVariables';
import { VariableDialog } from '@/components/VariableDialog';
import { VariableRenameDialog } from '@/components/VariableRenameDialog';
import { VariableDeleteDialog } from '@/components/VariableDeleteDialog';
import { VARIABLES_KEY } from '@/components/blockly-custom/constants';
import { countVariableUsageAcrossAllSprites, type VariableUsageInfo } from '@/utils/variableUsageCounter';
// Removed dynamic variable block imports - only using VARIABLE_VALUE block
import '@/components/blockly-custom/styles/non-draggable.css';

interface BlocklyWorkspaceProps {
  onCodeChange?: (code: string) => void;
  onExecute?: (commands: any[]) => void;
  onWorkspaceChange?: (
    executeBlocks: () => void,
    clearWorkspace: () => void,
    workspace: any,
  ) => void;
  onExecuteWhenClickBlock?: (command: any) => void;
  currentSprite?: string | number;
  onSpriteBlocksChange?: (spriteId: string, blocks: any) => void;
  spriteBlocks?: { [spriteId: string]: any };
  sprites?: any[]; // List of sprites for touching block dropdown
}

const BlocklyWorkspace: React.FC<BlocklyWorkspaceProps> = ({
  onCodeChange,
  onExecute,
  onWorkspaceChange,
  onExecuteWhenClickBlock,
  currentSprite,
  onSpriteBlocksChange,
  spriteBlocks = {},
  sprites = [],
}) => {
  const { t } = useI18n();
  const selectedSprite = useSelectedSprite();
  const { variables, renameVariable, deleteVariableDirect } = useVariables(selectedSprite?.idForStage);
  const blocklyDiv = useRef<HTMLDivElement>(null);
  const workspace = useRef<Blockly.WorkspaceSvg | null>(null);
  const currentSpriteRef = useRef<string | number | undefined>(currentSprite);
  const isLoadingBlocks = useRef<boolean>(false);
  const isProgrammaticLoad = useRef<boolean>(false);

  // Variable dialog state
  const [showVariableDialog, setShowVariableDialog] = React.useState(false);
  const [showRenameDialog, setShowRenameDialog] = React.useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [currentVariableName, setCurrentVariableName] = React.useState('');
  const [currentVariableUsage, setCurrentVariableUsage] = React.useState<VariableUsageInfo | null>(null);
  const [isRenaming, setIsRenaming] = React.useState(false);


  // Enhanced drag state management
  const dragState = useRef({
    isDragging: false,
    isToolboxDrag: false,
    dragStartTime: 0,
    pendingSave: false,
    saveTimeout: null as NodeJS.Timeout | null,
  });



  // Debounced save function to prevent excessive saves during drag operations
  const debouncedSave = useRef((spriteId: string) => {
    if (dragState.current.saveTimeout) {
      clearTimeout(dragState.current.saveTimeout);
    }

    dragState.current.saveTimeout = setTimeout(() => {
      if (!dragState.current.isDragging && workspace.current && !isLoadingBlocks.current) {
        const state = workspaceUtils.safeSave(workspace.current);
        if (onSpriteBlocksChange) {
          onSpriteBlocksChange(spriteId, state);
        }
        dragState.current.pendingSave = false;
      }
    }, 500); // 500ms delay after drag ends
  });

  // Function to update touching block dropdown with sprite list
  const updateTouchingBlockDropdown = () => {
    if (!workspace.current) return;

    // Get all touching blocks in the workspace
    const allBlocks = workspace.current.getAllBlocks(false);
    const touchingBlocks = allBlocks.filter(block => block.type === 'sensing_touchingobject');

    // Get dropdown options from the utility function
    const dropdownOptions = getSpriteOptions();

    // Update each touching block
    touchingBlocks.forEach(block => {
      const targetField = block.getField('TARGET');
      if (targetField && targetField instanceof Blockly.FieldDropdown) {

        // Store current value
        const currentValue = targetField.getValue();

        // Update the menu generator function
        (targetField as any).menuGenerator_ = function () {
          return getSpriteOptions();
        };

        // If current value is not in new options, reset to mouse-pointer
        const validValues = dropdownOptions.map(option => option[1]);
        if (currentValue && !validValues.includes(currentValue)) {
          targetField.setValue('mouse-pointer');
        }

        // Force the field to refresh
        if ((targetField as any).render_) {
          (targetField as any).render_();
        }

        // Force block to re-render
        block.render();
      }
    });
  };

  // Function to update variable dropdowns with current variables
  const updateVariableDropdowns = () => {
    if (!workspace.current) return;

    // Get all blocks with variable fields
    const allBlocks = workspace.current.getAllBlocks(false);
    const variableBlocks = allBlocks.filter(block =>
      block.type.includes('variables_') || block.type.includes('data_')
    );

    // Update each variable block
    variableBlocks.forEach(block => {
      const varField = block.getField('VAR');
      const listField = block.getField('LIST');

      if (varField && varField instanceof Blockly.FieldDropdown) {
        // Store current value
        const currentValue = varField.getValue();

        // Update the menu generator function for variables
        (varField as any).menuGenerator_ = function () {
          const options = getVariableOptions();
          // Add rename and delete options at the end
          const actionOptions: [string, string][] = [
            ...options,
            // ['---', '---'], // Separator
            ['Rename variable', 'RENAME_VARIABLE'],
            ['Delete variable', 'DELETE_VARIABLE']
          ];
          return actionOptions;
        };

        // Add validator for rename/delete actions
        (varField as any).setValidator((newValue: string) => {
          if (newValue === 'RENAME_VARIABLE') {
            // Trigger rename dialog
            const currentValue = block.getFieldValue('VAR') || 'my variable';
            window.dispatchEvent(new CustomEvent('variableRename', {
              detail: { currentValue }
            }));
            return currentValue; // Keep current value
          } else if (newValue === 'DELETE_VARIABLE') {
            // Check if trying to delete "my variable"
            const currentValue = block.getFieldValue('VAR') || 'my variable';
            if (currentValue === 'my variable') {
              alert('Cannot delete the default "my variable"');
              return currentValue; // Keep current value
            }
            // Trigger delete confirmation
            window.dispatchEvent(new CustomEvent('variableDelete', {
              detail: { currentValue }
            }));
            return currentValue; // Keep current value
          }
          return newValue; // Allow normal variable selection
        });

        // Force the field to refresh
        if ((varField as any).render_) {
          (varField as any).render_();
        }

        // Restore current value if it still exists in new options
        const newOptions = getVariableOptions();
        const validValues = newOptions.map(option => option[1]);
        if (currentValue && validValues.includes(currentValue)) {
          varField.setValue(currentValue);
        } else if (newOptions.length > 0) {
          // Set to first available option if current value is invalid
          // But don't change if the field already has a valid value
          const currentFieldValue = varField.getValue();
          if (currentFieldValue && !validValues.includes(currentFieldValue)) {
            varField.setValue(newOptions[0][1]);
          }
        }
      }

      if (listField && listField instanceof Blockly.FieldDropdown) {
        // Store current value
        const currentValue = listField.getValue();

        // Update the menu generator function for lists
        (listField as any).menuGenerator_ = function () {
          return getListOptions();
        };

        // Force the field to refresh
        if ((listField as any).render_) {
          (listField as any).render_();
        }

        // Restore current value if it still exists in new options
        const newOptions = getListOptions();
        const validValues = newOptions.map(option => option[1]);
        if (currentValue && validValues.includes(currentValue)) {
          listField.setValue(currentValue);
        } else if (newOptions.length > 0) {
          // Set to first available option if current value is invalid
          listField.setValue(newOptions[0][1]);
        }
      }

      // Force block to re-render
      block.render();
    });
  };

  // Function to update variable name in all blocks
  const updateVariableInBlocks = (oldName: string, newName: string) => {
    if (!workspace.current) return;

    const allBlocks = workspace.current.getAllBlocks(false);
    const variableBlocks = allBlocks.filter(block =>
      block.type.includes('variables_') || block.type.includes('data_')
    );

    variableBlocks.forEach(block => {
      const varField = block.getField('VAR');
      if (varField && varField.getValue() === oldName) {
        varField.setValue(newName);
        // Force re-render to update display
        block.render();
      }
    });
  };

  // Function to remove variable from all blocks when deleted
  const removeVariableFromBlocks = (variableName: string) => {
    if (!workspace.current) return;

    const allBlocks = workspace.current.getAllBlocks(false);
    const variableBlocks = allBlocks.filter(block =>
      block.type.includes('variables_') || block.type.includes('data_')
    );

    variableBlocks.forEach(block => {
      const varField = block.getField('VAR');
      if (varField && varField.getValue() === variableName) {
        // Set to first available variable or default
        const options = getVariableOptions();
        if (options.length > 0) {
          varField.setValue(options[0][1]);
        } else {
          varField.setValue('my variable');
        }
        // Force re-render to update display
        block.render();
      }
    });
  };

  // Function to update validators for all variable blocks
  const updateVariableBlockValidators = () => {
    if (!workspace.current) return;

    const allBlocks = workspace.current.getAllBlocks(false);
    const variableBlocks = allBlocks.filter(block =>
      block.type.includes('variables_') || block.type.includes('data_')
    );

    variableBlocks.forEach(block => {
      const varField = block.getField('VAR');
      if (varField && varField instanceof Blockly.FieldDropdown) {
        // Add validator for rename/delete actions if not already present
        if (!(varField as any).getValidator) {
          (varField as any).setValidator((newValue: string) => {
            if (newValue === 'RENAME_VARIABLE') {
              // Trigger rename dialog
              const currentValue = block.getFieldValue('VAR') || 'my variable';
              window.dispatchEvent(new CustomEvent('variableRename', {
                detail: { currentValue }
              }));
              return currentValue; // Keep current value
            } else if (newValue === 'DELETE_VARIABLE') {
              // Check if trying to delete "my variable"
              const currentValue = block.getFieldValue('VAR') || 'my variable';
              if (currentValue === 'my variable') {
                alert('Cannot delete the default "my variable"');
                return currentValue; // Keep current value
              }
              // Trigger delete confirmation
              window.dispatchEvent(new CustomEvent('variableDelete', {
                detail: { currentValue }
              }));
              return currentValue; // Keep current value
            }
            return newValue; // Allow normal variable selection
          });
        }
      }
    });
  };

  // Function to update variable dropdowns without changing current values
  const updateVariableDropdownsWithoutValueChange = () => {
    if (!workspace.current) return;

    // Get all blocks with variable fields
    const allBlocks = workspace.current.getAllBlocks(false);
    const variableBlocks = allBlocks.filter(block =>
      block.type.includes('variables_') || block.type.includes('data_')
    );

    // Update each variable block
    variableBlocks.forEach(block => {
      const varField = block.getField('VAR');
      const listField = block.getField('LIST');

      if (varField && varField instanceof Blockly.FieldDropdown) {
        // Update the menu generator function for variables
        (varField as any).menuGenerator_ = function () {
          const options = getVariableOptions();
          // Add rename and delete options at the end
          const actionOptions: [string, string][] = [
            ...options,
            // ['---', '---'], // Separator
            ['Rename variable', 'RENAME_VARIABLE'],
            ['Delete variable', 'DELETE_VARIABLE']
          ];
          return actionOptions;
        };

        // Add validator for rename/delete actions
        (varField as any).setValidator((newValue: string) => {
          if (newValue === 'RENAME_VARIABLE') {
            // Trigger rename dialog
            const currentValue = block.getFieldValue('VAR') || 'my variable';
            window.dispatchEvent(new CustomEvent('variableRename', {
              detail: { currentValue }
            }));
            return currentValue; // Keep current value
          } else if (newValue === 'DELETE_VARIABLE') {
            // Check if trying to delete "my variable"
            const currentValue = block.getFieldValue('VAR') || 'my variable';
            if (currentValue === 'my variable') {
              alert('Cannot delete the default "my variable"');
              return currentValue; // Keep current value
            }
            // Trigger delete confirmation
            window.dispatchEvent(new CustomEvent('variableDelete', {
              detail: { currentValue }
            }));
            return currentValue; // Keep current value
          }
          return newValue; // Allow normal variable selection
        });

        // Force the field to refresh
        if ((varField as any).render_) {
          (varField as any).render_();
        }
      }

      if (listField && listField instanceof Blockly.FieldDropdown) {
        // Update the menu generator function for lists
        (listField as any).menuGenerator_ = function () {
          return getListOptions();
        };

        // Force the field to refresh
        if ((listField as any).render_) {
          (listField as any).render_();
        }
      }

      // Force block to re-render
      block.render();
    });
  };

  // Deeply tag a command tree with ownerId and scriptId
  const attachOwnerAndScriptDeep = (cmd: any, ownerId: string | number, scriptId: string): any => {
    if (!cmd || typeof cmd !== 'object') return cmd;
    const clone: any = { ...cmd, __ownerId: ownerId };
    if (scriptId && !clone.__scriptId) clone.__scriptId = scriptId;

    if (clone.next) clone.next = attachOwnerAndScriptDeep(clone.next, ownerId, scriptId);
    if (Array.isArray(clone.subcommands)) {
      clone.subcommands = clone.subcommands.map((c: any) => attachOwnerAndScriptDeep(c, ownerId, scriptId));
    }
    if (Array.isArray(clone.elseSubcommands)) {
      clone.elseSubcommands = clone.elseSubcommands.map((c: any) => attachOwnerAndScriptDeep(c, ownerId, scriptId));
    }
    if (clone.condition) clone.condition = attachOwnerAndScriptDeep(clone.condition, ownerId, scriptId);
    if (clone.left) clone.left = attachOwnerAndScriptDeep(clone.left, ownerId, scriptId);
    if (clone.right) clone.right = attachOwnerAndScriptDeep(clone.right, ownerId, scriptId);
    if (clone.a) clone.a = attachOwnerAndScriptDeep(clone.a, ownerId, scriptId);
    if (clone.b) clone.b = attachOwnerAndScriptDeep(clone.b, ownerId, scriptId);
    if (clone.valueInput) clone.valueInput = attachOwnerAndScriptDeep(clone.valueInput, ownerId, scriptId);

    return clone;
  };

  // Enhanced save function that respects drag operations
  const saveCurrentSpriteBlocks = () => {
    if (workspace.current && currentSpriteRef.current !== undefined && !isLoadingBlocks.current) {
      const spriteId = String(currentSpriteRef.current);

      if (dragState.current.isDragging) {
        // Queue save for later if currently dragging
        dragState.current.pendingSave = true;
        debouncedSave.current(spriteId);
      } else {
        // Immediate save if not dragging
        const state = workspaceUtils.safeSave(workspace.current);
        if (onSpriteBlocksChange) {
          onSpriteBlocksChange(spriteId, state);
        }
      }
    }
  };

  // Enhanced load function with drag state awareness
  const loadSpriteBlocks = (spriteId: string | number) => {
    console.log('loadSpriteBlocks called for sprite:', spriteId);

    if (!workspace.current) {
      console.log('Workspace not ready yet');
      return;
    }

    // Enhanced drag detection - check multiple drag states
    const isCurrentlyDragging =
      dragState.current.isDragging ||
      (workspace.current.isDragging && workspace.current.isDragging()) ||
      (workspace.current.getToolbox() as any)?.flyout_?.isVisible();

    if (isCurrentlyDragging) {
      console.log('Drag operation detected, deferring sprite block load');
      // Use longer delay for better stability
      setTimeout(() => loadSpriteBlocks(spriteId), 250);
      return;
    }

    // Check if blocks actually need to be loaded
    const currentBlocks = spriteBlocks[spriteId];
    const currentWorkspaceBlocks = workspace.current.getAllBlocks(false);

    // Skip if no change needed
    if (!currentBlocks && currentWorkspaceBlocks.length === 0) {
      console.log('No blocks to load and workspace is empty, skipping');
      return;
    }

    console.log('Loading blocks for sprite:', spriteId, 'blocks:', currentBlocks);
    isLoadingBlocks.current = true;
    isProgrammaticLoad.current = true;

    try {
      if (currentBlocks) {
        // Clear and load new blocks
        workspace.current.clear();
        Blockly.serialization.workspaces.load(currentBlocks, workspace.current);
        console.log('Successfully loaded blocks for sprite:', spriteId);
      } else {
        // Clear workspace if no blocks
        workspace.current.clear();
        console.log('Cleared workspace for sprite with no blocks:', spriteId);
      }

      generateCode();
    } catch (error) {
      console.error('Error loading sprite blocks:', error);
    } finally {
      isLoadingBlocks.current = false;
      // Longer delay to ensure drag operations don't interfere
      setTimeout(() => {
        isProgrammaticLoad.current = false;
      }, 300);
    }
  };

  // Enhanced drag detection system
  const setupDragDetection = () => {
    if (!workspace.current || !blocklyDiv.current) return;

    // Enhanced mouse event handlers
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Element;

      // Check if trying to drag "Make a Variable" block
      const makeVariableBlock = target.closest('[data-id*="variables_make_variable"]');
      if (makeVariableBlock) {
        e.preventDefault();
        e.stopPropagation();
        console.log('Prevented dragging Make a Variable block');
        return;
      }

      // Check if drag is starting from toolbox
      const isFromToolbox = target.closest('.blocklyToolboxDiv') ||
        target.closest('.blocklyFlyout') ||
        target.closest('.blocklyBlockCanvas .blocklyDraggable');

      if (isFromToolbox || target.closest('.blocklyBlockCanvas')) {
        dragState.current.isDragging = true;
        dragState.current.isToolboxDrag = !!isFromToolbox;
        dragState.current.dragStartTime = Date.now();
        console.log('Drag started:', { isFromToolbox, target: target.className });
      }
    };

    const handleMouseUp = (_e: MouseEvent) => {
      if (dragState.current.isDragging) {
        const dragDuration = Date.now() - dragState.current.dragStartTime;
        console.log('Drag ended, duration:', dragDuration + 'ms');

        // Small delay before marking drag as complete to ensure all Blockly events finish
        setTimeout(() => {
          dragState.current.isDragging = false;
          dragState.current.isToolboxDrag = false;

          // Execute pending save if needed
          if (dragState.current.pendingSave && currentSpriteRef.current) {
            const spriteId = String(currentSpriteRef.current);
            debouncedSave.current(spriteId);
          }
        }, 100);
      }
    };

    // Global mouse events for reliable drag tracking
    document.addEventListener('mousedown', handleMouseDown, true);
    document.addEventListener('mouseup', handleMouseUp, true);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown, true);
      document.removeEventListener('mouseup', handleMouseUp, true);
    };
  };

  // Improved workspace change handler
  const handleWorkspaceChange = async (e: any) => {

    // Skip if loading or programmatic changes
    if (isLoadingBlocks.current || isProgrammaticLoad.current) {
      return;
    }
    // Handle different event types with drag awareness
    switch (e.type) {
      case Blockly.Events.BLOCK_CREATE:
        console.log('BLOCK_CREATE event');
        generateCode();
        // Only save immediately if not dragging from toolbox
        if (!dragState.current.isToolboxDrag) {
          saveCurrentSpriteBlocks();
        } else {
          dragState.current.pendingSave = true;
        }
        // Update touching block dropdown if a new touching block was created
        if (e.blockId && workspace.current) {
          const block = workspace.current.getBlockById(e.blockId);
          if (block && block.type === 'sensing_touchingobject') {
            updateTouchingBlockDropdown();
          }
        }
        break;

      case Blockly.Events.BLOCK_MOVE:
        generateCode();
        // Always defer save on move events to avoid conflicts
        dragState.current.pendingSave = true;
        debouncedSave.current(String(currentSpriteRef.current || ''));
        break;

      case Blockly.Events.BLOCK_CHANGE:
        generateCode();
        // Check if this is a variable field change
        if (e.element === 'field' && e.name === 'VAR') {
          console.log('Variable field changed');
        }
        if (!dragState.current.isDragging) {
          saveCurrentSpriteBlocks();
        } else {
          dragState.current.pendingSave = true;
        }
        break;

      case Blockly.Events.BLOCK_DELETE:
        generateCode();
        if (!dragState.current.isDragging) {
          saveCurrentSpriteBlocks();
        } else {
          dragState.current.pendingSave = true;
        }
        break;

      case Blockly.Events.CLICK:
        // Check if this is a special block that should open dialog instead of executing
        const clickedBlock = workspace.current?.getBlockById(e.blockId);
        if (clickedBlock) {
          const blockType = clickedBlock.type;

          // Handle special blocks that open dialogs
          if (blockType === VARIABLES_KEY.MAKE_VARIABLE) {
            console.log('Opening variable dialog from click');
            setShowVariableDialog(true);
            break;
          }

          // For other blocks, execute normally
          // Ensure runtime is reset before executing clicked block
          stopManager.reset();
          const topBlock = clickedBlock.getRootBlock();

          // Execute all connected blocks in the group
          let current: any = topBlock;

          while (current && !stopManager.shouldStop()) {
            const command = blockToCommand(current);
            if (command && onExecuteWhenClickBlock) {
              const ownerId = currentSprite || currentSpriteRef.current;
              if (ownerId) {
                const scriptId = `click_${Date.now()}_${Math.random().toString(36).slice(2)}`;
                const deepTagged = attachOwnerAndScriptDeep(command, ownerId, scriptId);

                // Register with StopManager
                stopManager.registerScript(scriptId, String(ownerId), 'click');

                try {
                  await onExecuteWhenClickBlock(deepTagged);

                  // Removed dynamic variable block refresh - only using VARIABLE_VALUE block
                } finally {
                  stopManager.unregisterScript(scriptId);
                }
              }
            }
            current = current.getNextBlock();
          }
        }

        // Defer resize to avoid interrupting other operations
        setTimeout(() => {
          if (workspace.current && !stopManager.shouldStop()) {
            workspace.current.resize();
          }
        }, 100);
        break;

      case Blockly.Events.CREATE:
        // Check if trying to create "Make a Variable" block
        if (e.blockId && workspace.current) {
          const block = workspace.current.getBlockById(e.blockId);
          if (block && block.type === VARIABLES_KEY.MAKE_VARIABLE) {
            console.log('Prevented creating Make a Variable block in workspace');
            // Remove the block immediately without setTimeout
            if (block && !block.isDisposed()) {
              block.dispose();
            }
            // Open dialog instead
            setShowVariableDialog(true);
            return;
          }
        }
        break;

      case Blockly.Events.TOOLBOX_ITEM_SELECT:
        // Defer resize to avoid conflicts
        setTimeout(() => {
          if (workspace.current) {
            workspace.current.resize();
          }
        }, 150);
        break;
    }
  };

  // Optimized resize handler
  const handleResize = () => {
    if (workspace.current && !dragState.current.isDragging) {
      setTimeout(() => {
        if (workspace.current && !dragState.current.isDragging) {
          workspace.current.resize();
        }
      }, 100);
    }
  };

  const generateCode = () => {
    if (workspace.current) {
      const code = javascriptGenerator.workspaceToCode(workspace.current);
      if (onCodeChange) {
        onCodeChange(code);
      }
    }
  };

  const executeBlocks = () => {
    const commands = getBlocksFromWorkspace(workspace.current);
    if (onExecute) {
      onExecute(commands);
    }
  };

  const clearWorkspace = () => {
    if (workspace.current) {
      workspace.current.clear();
      if (onExecute) {
        onExecute([]);
      }
      if (currentSpriteRef.current !== undefined && onSpriteBlocksChange) {
        onSpriteBlocksChange(String(currentSpriteRef.current), null);
      }
    }
  };

  // Sprite change effect with improved timing
  useEffect(() => {
    if (currentSprite !== undefined && currentSprite !== currentSpriteRef.current) {
      // Save current sprite blocks before switching
      saveCurrentSpriteBlocks();

      // Wait for save to complete before switching
      setTimeout(() => {
        currentSpriteRef.current = currentSprite;
        loadSpriteBlocks(currentSprite);
      }, 200);
    }
  }, [currentSprite]);

  // Enhanced sprite blocks update effect
  useEffect(() => {
    if (currentSprite !== undefined &&
      workspace.current &&
      !isLoadingBlocks.current &&
      !isProgrammaticLoad.current &&
      !dragState.current.isDragging) {

      const targetBlocks = spriteBlocks[currentSprite];
      const currentState = workspaceUtils.safeSave(workspace.current);

      // Only reload if blocks actually changed
      if (JSON.stringify(targetBlocks) !== JSON.stringify(currentState)) {
        loadSpriteBlocks(currentSprite);
      }
    }
  }, [spriteBlocks]);

  // Listen for autosave restore completion to ensure blocks are loaded
  useEffect(() => {
    const handleAutosaveBlocksReady = () => {
      if (currentSprite !== undefined && workspace.current) {
        // Small delay to ensure Redux state has propagated
        setTimeout(() => {
          const targetBlocks = spriteBlocks[currentSprite];
          if (targetBlocks) {
            loadSpriteBlocks(currentSprite);
          }
        }, 100);
      }
    };

    window.addEventListener('autosave-blocks-ready', handleAutosaveBlocksReady);
    return () => {
      window.removeEventListener('autosave-blocks-ready', handleAutosaveBlocksReady);
    };
  }, [currentSprite, spriteBlocks]);

  // Main initialization effect
  useEffect(() => {
    if (blocklyDiv.current) {
      defineAllBlocks(t, selectedSprite?.idForStage);

      // Enhanced workspace configuration
      const enhancedConfig = {
        ...WORKSPACE_CONFIG,
        // Optimize for smoother dragging
        move: {
          scrollbars: true,
          drag: true,
          wheel: true,
        },
        // Reduce lag during drag operations
        maxTrashcanContents: 32,
        trashcan: true,
      };

      // Create workspace with toolbox
      workspace.current = Blockly.inject(blocklyDiv.current, {
        toolbox: createToolboxConfig(t, selectedSprite?.idForStage),
        ...enhancedConfig,
      });

      // Variable management is now handled by Redux store


      // Setup event listeners
      workspace.current.addChangeListener(handleWorkspaceChange);

      // Add event listeners for variable rename and delete actions
      const handleRenameVariable = (event: CustomEvent) => {
        const currentValue = event.detail.currentValue;
        if (currentValue && currentValue !== 'my variable') {
          setCurrentVariableName(currentValue);
          setShowRenameDialog(true);
        }
      };

      const handleDeleteVariable = (event: CustomEvent) => {
        const currentValue = event.detail.currentValue;
        if (currentValue && currentValue !== 'my variable') {
          // Count variable usage
          const usageInfo = countVariableUsageAcrossAllSprites(
            currentValue,
            spriteBlocks,
            selectedSprite?.idForStage,
            workspace.current
          );
          setCurrentVariableName(currentValue);
          setCurrentVariableUsage(usageInfo);
          setShowDeleteDialog(true);
        } else {
          alert('Cannot delete the default "my variable"');
        }
      };

      window.addEventListener('variableRename', handleRenameVariable as EventListener);
      window.addEventListener('variableDelete', handleDeleteVariable as EventListener);

      // Removed dynamic variable block listener - only using VARIABLE_VALUE block

      // Add specific listener to prevent Make a Variable blocks with high priority
      const preventMakeVariableListener = (e: any) => {
        if (e.type === Blockly.Events.CREATE && e.blockId) {
          const block = workspace.current?.getBlockById(e.blockId);
          if (block && block.type === VARIABLES_KEY.MAKE_VARIABLE) {
            console.log('Intercepted Make a Variable block creation');
            // Dispose the block immediately without setTimeout
            if (block && !block.isDisposed()) {
              block.dispose();
            }
            // Open dialog instead
            setShowVariableDialog(true);
            // Prevent the event from propagating
            e.preventDefault && e.preventDefault();
            e.stopPropagation && e.stopPropagation();
            // Return false to stop event processing
            return false;
          }
        }
      };
      workspace.current.addChangeListener(preventMakeVariableListener);

      // Add additional prevention using workspace events
      const originalNewBlock = workspace.current.newBlock;
      workspace.current.newBlock = function (prototypeName: string, opt_id?: string) {
        if (prototypeName === VARIABLES_KEY.MAKE_VARIABLE) {
          console.log('Prevented newBlock creation for Make a Variable');
          setShowVariableDialog(true);
          // Return a dummy block that will be immediately disposed
          const dummyBlock = originalNewBlock.call(this, 'text', opt_id);
          if (dummyBlock) {
            dummyBlock.dispose();
          }
          return dummyBlock;
        }
        return originalNewBlock.call(this, prototypeName, opt_id);
      };

      // Setup drag detection
      const cleanupDragDetection = setupDragDetection();

      // Setup wheel zoom prevention
      const preventWheelZoom = createWheelZoomPreventer();
      blocklyDiv.current.addEventListener('wheel', preventWheelZoom, { passive: false });
      (blocklyDiv.current as any).preventWheelZoom = preventWheelZoom;

      // Apply custom styles
      applyCustomStyles(blocklyDiv.current);

      // Setup ResizeObserver with drag awareness
      const resizeObserver = new ResizeObserver(() => {
        if (!dragState.current.isDragging) {
          handleResize();
        }
      });
      resizeObserver.observe(blocklyDiv.current);
      (blocklyDiv.current as any).resizeObserver = resizeObserver;

      // Load initial sprite blocks with delay
      if (currentSprite !== undefined) {
        currentSpriteRef.current = currentSprite;
        setTimeout(() => {
          loadSpriteBlocks(currentSprite);
        }, 300);
      }

      // Notify parent
      if (onWorkspaceChange) {
        onWorkspaceChange(executeBlocks, clearWorkspace, workspace.current);
      }

      return () => {
        // Cleanup
        if (dragState.current.saveTimeout) {
          clearTimeout(dragState.current.saveTimeout);
        }

        saveCurrentSpriteBlocks();
        cleanupDragDetection?.();

        if (blocklyDiv.current && (blocklyDiv.current as any).preventWheelZoom) {
          blocklyDiv.current.removeEventListener('wheel', (blocklyDiv.current as any).preventWheelZoom);
        }

        if (blocklyDiv.current) {
          cleanupCustomStyles(blocklyDiv.current);
        }

        if (blocklyDiv.current && (blocklyDiv.current as any).resizeObserver) {
          (blocklyDiv.current as any).resizeObserver.disconnect();
        }

        // Removed dynamic variable block cleanup - only using VARIABLE_VALUE block

        if (workspace.current) {
          workspace.current.dispose();
        }

        // Cleanup event listeners
        window.removeEventListener('variableRename', handleRenameVariable as EventListener);
        window.removeEventListener('variableDelete', handleDeleteVariable as EventListener);
      };
    }
  }, []);

  // Language change effect
  useEffect(() => {
    if (workspace.current) {
      defineAllBlocks(t, selectedSprite?.idForStage);
      const newToolboxConfig = createToolboxConfig(t, selectedSprite?.idForStage);
      workspace.current.updateToolbox(newToolboxConfig);
    }
  }, [t, selectedSprite?.idForStage]);

  // Update touching block dropdown when sprites change
  useEffect(() => {
    if (workspace.current && sprites.length > 0) {
      updateTouchingBlockDropdown();
    }
  }, [sprites, currentSprite]);

  // Update variable dropdowns when variables change
  useEffect(() => {
    if (workspace.current && variables && !isRenaming) {
      updateVariableDropdownsWithoutValueChange();
      updateVariableBlockValidators();
    }
  }, [variables, isRenaming]);

  return (
    <div className="w-full h-full" style={{ position: 'relative' }}>
      <div
        ref={blocklyDiv}
        className="w-full h-full"
        style={{
          overflow: 'hidden',
          position: 'relative',
        }}
      />
      {/* Fixed top-left sprite preview overlay */}
      <div
        style={{
          position: 'absolute',
          top: 20,
          right: 16,
          zIndex: 10,
          pointerEvents: 'none',
        }}
      >
        <SpritePreview sprite={selectedSprite} size={56} opacity={0.6} blur={0.5} />
      </div>


      {/* Variable Dialog */}
      <VariableDialog
        isOpen={showVariableDialog}
        onClose={() => setShowVariableDialog(false)}
        onVariableCreated={(variable) => {
          console.log('Variable created:', variable);
          // Refresh workspace to show new variable
          if (workspace.current) {
            // Remove any "Make a Variable" blocks from workspace
            const allBlocks = workspace.current.getAllBlocks(false);
            allBlocks.forEach(block => {
              if (block.type === VARIABLES_KEY.MAKE_VARIABLE) {
                block.dispose();
              }
            });

            // Variable created - no need to create dynamic blocks, just refresh variable fields
            console.log('Variable created:', variable.name);

            // Update variable dropdowns to show new variables
            updateVariableDropdowns();

            // Update validators for existing blocks
            updateVariableBlockValidators();

            // Update toolbox to include new variable
            console.log('Updating toolbox...');
            const newToolboxConfig = createToolboxConfig(t, selectedSprite?.idForStage);
            console.log('New toolbox config:', newToolboxConfig);
            workspace.current.updateToolbox(newToolboxConfig);
            // Resize workspace to ensure proper layout
            setTimeout(() => {
              if (workspace.current) {
                workspace.current.resize();
              }
            }, 100);
          }
        }}
      />

      {/* Variable Rename Dialog */}
      <VariableRenameDialog
        isOpen={showRenameDialog}
        onClose={() => setShowRenameDialog(false)}
        onConfirm={(newName) => {
          if (selectedSprite?.idForStage) {
            // Set flag to prevent useEffect from interfering
            setIsRenaming(true);

            // Use the rename function from useVariables hook
            renameVariable(currentVariableName, newName);

            // Update all blocks that use this variable FIRST
            updateVariableInBlocks(currentVariableName, newName);

            // Then refresh workspace (but don't override the values we just set)
            setTimeout(() => {
              if (workspace.current) {
                // Only update dropdowns without changing current values
                updateVariableDropdownsWithoutValueChange();
                workspace.current.resize();
              }
              // Reset flag after everything is done
              setIsRenaming(false);
            }, 100);
          }
          setShowRenameDialog(false);
        }}
        currentName={currentVariableName}
        isGlobal={currentVariableUsage?.isGlobal || false}
        currentSpriteId={selectedSprite?.idForStage}
      />

      {/* Variable Delete Dialog */}
      <VariableDeleteDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={() => {
          if (selectedSprite?.idForStage && currentVariableUsage) {
            // Set flag to prevent useEffect from interfering
            setIsRenaming(true);

            // Use the delete function from useVariables hook
            deleteVariableDirect(currentVariableName);

            // Remove variable from all blocks
            removeVariableFromBlocks(currentVariableName);

            // Refresh workspace
            setTimeout(() => {
              if (workspace.current) {
                updateVariableDropdownsWithoutValueChange();
                workspace.current.resize();
              }
              // Reset flag after everything is done
              setIsRenaming(false);
            }, 100);
          }
          setShowDeleteDialog(false);
        }}
        variableName={currentVariableName}
        usageInfo={currentVariableUsage || { totalUsage: 0, usageBySprite: {}, isGlobal: false }}
        currentSpriteId={selectedSprite?.idForStage}
      />
    </div>
  );
};

export default BlocklyWorkspace;
import { useEffect, useRef, useCallback } from 'react';
import { store } from '@/store';
import { autosaveService, type AutosaveData } from '@/utils/autosaveService';
import { getVariableState, subscribeToVariables } from '@/utils/variableManager';

// Simple debounce utility
const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) & { cancel: () => void } => {
  let timeoutId: NodeJS.Timeout | null = null;

  const debouncedFunction = (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };

  debouncedFunction.cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  return debouncedFunction;
};

const AUTOSAVE_DEBOUNCE_MS = 500;

export interface UseAutosaveOptions {
  enabled?: boolean;
}

export const useAutosave = (options: UseAutosaveOptions = {}) => {
  const { enabled = true } = options;

  // Track previous state to avoid unnecessary saves
  const previousStateRef = useRef<string>('');

  // Use ref to track enabled state to avoid stale closure
  const enabledRef = useRef(enabled);
  useEffect(() => {
    enabledRef.current = enabled;
    console.log(`🔧 Autosave: enabled state changed to ${enabled}`);
  }, [enabled]);

  // Debounced save function
  const debouncedSave = useRef(
    debounce(() => {
      // Check enabled from ref to avoid stale closure
      if (!enabledRef.current) {
        console.log('⏸️ Autosave: Disabled (not initialized yet)');
        return;
      }

      try {
        // Get fresh state from Redux store directly to avoid stale closures
        const currentStoreState = store.getState();
        const variables = getVariableState();

        const autosaveData: AutosaveData = {
          version: '1.0.0',
          timestamp: new Date().toISOString(),
          spriteBlocks: currentStoreState.spriteBlocks.blocks,
          sprites: currentStoreState.sprite.spritesOfStage,
          backdrops: currentStoreState.backdrop.backdropOfStage,
          variables,
          selectedSpriteId: currentStoreState.sprite.selectedSprite?.idForStage,
          selectedBackdropId: currentStoreState.backdrop.selectedBackdrop?.idForStage,
          projectName: currentStoreState.spriteBlocks.projectName,
        };

        // Only save if state actually changed
        const currentState = JSON.stringify(autosaveData);
        if (currentState !== previousStateRef.current) {
          console.log('💾 Autosave: State changed, saving...');
          const saved = autosaveService.save(autosaveData);
          if (saved) {
            console.log('✅ Autosave: Project saved to localStorage');
          } else {
            console.warn('⚠️ Autosave: Failed to save to localStorage');
          }
          previousStateRef.current = currentState;
        } else {
          console.log('⏭️ Autosave: State unchanged, skipping save');
        }
      } catch (error) {
        console.error('❌ Autosave: Error in debounced save:', error);
      }
    }, AUTOSAVE_DEBOUNCE_MS),
  ).current;

  // Clear function
  const clear = useCallback(() => {
    debouncedSave.cancel?.();
    autosaveService.clear();
    previousStateRef.current = '';
  }, [debouncedSave]);

  // Subscribe to Redux store changes
  useEffect(() => {
    if (!enabled) {
      console.log('⏸️ Autosave: Redux subscription disabled (not initialized yet)');
      return;
    }

    console.log('✅ Autosave: Subscribing to Redux store changes');
    const unsubscribe = store.subscribe(() => {
      console.log('🔄 Autosave: Redux store changed, triggering debounced save...');
      debouncedSave();
    });

    return () => {
      console.log('🛑 Autosave: Unsubscribing from Redux store');
      unsubscribe();
    };
  }, [enabled, debouncedSave]);

  // Subscribe to variable manager changes
  useEffect(() => {
    if (!enabled) {
      return;
    }

    console.log('✅ Autosave: Subscribing to variable manager changes');
    const unsubscribe = subscribeToVariables(() => {
      console.log('🔄 Autosave: Variables changed, triggering debounced save...');
      debouncedSave();
    });

    return () => {
      unsubscribe();
    };
  }, [enabled, debouncedSave]);

  return {
    clear,
  };
};


import { useEffect, useRef, useState } from 'react';
import { useAppDispatch } from '@/hooks/redux';
import { useAutosave } from '@/hooks/useAutosave';
import { autosaveService } from '@/utils/autosaveService';
import { loadVariables } from '@/utils/variableManager';
import { store } from '@/store';
import {
  setSpritesOfStage,
  setSelectedSprite,
} from '@/store/slices/spriteSlice';
import {
  setBackdropsOfStage,
  setSelectedBackdrop,
} from '@/store/slices/backdropSlice';
import { loadProject } from '@/store/slices/spriteBlocksSlice';
import { SpriteDefaultsManager } from '@/utils/spriteDetaults';
import { LoadingScreen } from './LoadingScreen';
import { preloadImages } from '@/utils/imagePreloader';

const spriteDefaults = SpriteDefaultsManager.getInstance();

interface AutosaveProviderProps {
  children: React.ReactNode;
  onNewProjectReady?: () => void;
  onRestoreComplete?: () => void;
}

export const AutosaveProvider: React.FC<AutosaveProviderProps> = ({
  children,
  onNewProjectReady,
  onRestoreComplete,
}) => {
  const dispatch = useAppDispatch();
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const hasRestoredRef = useRef(false);

  // Get autosave hook - only enable after initialization
  const { clear } = useAutosave({
    enabled: isInitialized,
  });

  // Initialize autosave restore on mount
  useEffect(() => {
    if (hasRestoredRef.current) {
      return;
    }

    const initializeAutosave = async () => {
      try {
        // Check if autosave data exists in localStorage
        const hasAutosave = autosaveService.exists();

        if (!hasAutosave) {
          // No autosave data - load new project
          console.log('📝 Autosave: No autosave data found, loading new project');
          hasRestoredRef.current = true;
          setIsInitialized(true);
          console.log('✅ Autosave: Enabling autosave for new project');
          
          // Wait for handleNewProject to complete before hiding loading
          const handleNewProjectComplete = () => {
            setIsLoading(false);
            window.removeEventListener('autosave-new-project-complete', handleNewProjectComplete);
          };
          window.addEventListener('autosave-new-project-complete', handleNewProjectComplete);
          
          onNewProjectReady?.();
          // Dispatch event to notify Layout to call handleNewProject
          window.dispatchEvent(new Event('autosave-new-project-ready'));
          
          // Safety fallback: hide loading after 5 seconds if not already hidden
          setTimeout(() => {
            setIsLoading(false);
          }, 5000);
          return;
        }

        // Try to load autosaved data
        const autosaveData = autosaveService.load();

        // Check if data is valid (has sprites)
        if (!autosaveData || !autosaveData.sprites || autosaveData.sprites.length === 0) {
          // Invalid or empty data - load new project
          console.log('⚠️ Autosave: Invalid autosave data, loading new project');
          hasRestoredRef.current = true;
          setIsInitialized(true);
          console.log('✅ Autosave: Enabling autosave for new project');
          
          // Wait for handleNewProject to complete before hiding loading
          const handleNewProjectComplete = () => {
            setIsLoading(false);
            window.removeEventListener('autosave-new-project-complete', handleNewProjectComplete);
          };
          window.addEventListener('autosave-new-project-complete', handleNewProjectComplete);
          
          onNewProjectReady?.();
          // Dispatch event to notify Layout to call handleNewProject
          window.dispatchEvent(new Event('autosave-new-project-ready'));
          
          // Safety fallback: hide loading after 5 seconds if not already hidden
          setTimeout(() => {
            setIsLoading(false);
          }, 5000);
          return;
        }

        // Valid autosave data exists - restore project
        console.log('🔄 Autosave: Restoring project from localStorage...');
        // Load sprites
        dispatch(setSpritesOfStage(autosaveData.sprites));

        // Store sprite defaults
        autosaveData.sprites.forEach((sprite: any) => {
          spriteDefaults.storeDefaults(sprite);
        });

        // Load backdrops
        dispatch(setBackdropsOfStage(autosaveData.backdrops || []));

        // Load variables
        if (autosaveData.variables) {
          loadVariables(autosaveData.variables);
        }

        // Restore selected sprite FIRST (before loading blocks) so BlocklyWorkspace knows which sprite to load
        setTimeout(() => {
          const currentState = store.getState();
          const currentBackdrops = currentState.backdrop.backdropOfStage;
          const currentSprites = currentState.sprite.spritesOfStage;

          // Restore selected sprite
          if (currentSprites.length > 0) {
            if (autosaveData.selectedSpriteId) {
              const selectedSprite = currentSprites.find(
                (s: any) => s.idForStage === autosaveData.selectedSpriteId,
              );
              if (selectedSprite) {
                dispatch(setSelectedSprite(selectedSprite));
              } else {
                // Selected sprite ID not found, select first sprite
                dispatch(setSelectedSprite(currentSprites[0]));
              }
            } else {
              // No selected sprite ID, select first sprite
              dispatch(setSelectedSprite(currentSprites[0]));
            }
          }

          // Restore selected backdrop
          if (currentBackdrops.length > 0) {
            if (autosaveData.selectedBackdropId) {
              const selectedBackdrop = currentBackdrops.find(
                (b: any) => b.idForStage === autosaveData.selectedBackdropId,
              );
              if (selectedBackdrop) {
                dispatch(setSelectedBackdrop(selectedBackdrop));
              } else {
                dispatch(setSelectedBackdrop(currentBackdrops[0]));
              }
            } else {
              dispatch(setSelectedBackdrop(currentBackdrops[0]));
            }
          }

          // Load project data (blocks, project name, etc.) AFTER selected sprite is set
          setTimeout(() => {
            const projectData = autosaveService.toProjectData(autosaveData);
            dispatch(loadProject({ projectData }));

            // Dispatch event to notify that blocks are ready to be loaded into workspace
            setTimeout(async () => {
              window.dispatchEvent(new Event('autosave-blocks-ready'));
              
              // Preload all images before hiding loading
              const currentState = store.getState();
              const allSprites = currentState.sprite.spritesOfStage;
              const allBackdrops = currentState.backdrop.backdropOfStage;
              
              // Collect all image URLs
              const imageUrls: string[] = [];
              
              // Collect sprite costume images
              allSprites.forEach((sprite: any) => {
                if (sprite.costumes && Array.isArray(sprite.costumes)) {
                  sprite.costumes.forEach((costume: any) => {
                    if (costume.url) {
                      imageUrls.push(costume.url);
                    }
                  });
                }
                // Also add current costume
                if (sprite.currentCostumes?.url) {
                  imageUrls.push(sprite.currentCostumes.url);
                }
              });
              
              // Collect backdrop images
              allBackdrops.forEach((backdrop: any) => {
                if (backdrop.image) {
                  imageUrls.push(backdrop.image);
                }
              });
              
              // Preload all images
              console.log(`🖼️ Preloading ${imageUrls.length} images before hiding loading...`);
              await preloadImages(imageUrls);
              
              // Hide loading after all images are preloaded
              setIsLoading(false);
            }, 200);
          }, 100);
        }, 100);

        hasRestoredRef.current = true;
        setIsInitialized(true);
        console.log('✅ Autosave: Restore complete, enabling autosave');
        onRestoreComplete?.();
        // Dispatch event to notify Layout that restore is complete
        window.dispatchEvent(new Event('autosave-restore-complete'));
        
        // Safety fallback: hide loading after 5 seconds if not already hidden
        setTimeout(() => {
          setIsLoading(false);
        }, 5000);
      } catch (error) {
        console.error('❌ Autosave: Error during initialization:', error);
        // On error, load new project
        hasRestoredRef.current = true;
        setIsInitialized(true);
        
        // Wait for handleNewProject to complete before hiding loading
        const handleNewProjectComplete = () => {
          setIsLoading(false);
          window.removeEventListener('autosave-new-project-complete', handleNewProjectComplete);
        };
        window.addEventListener('autosave-new-project-complete', handleNewProjectComplete);
        
        onNewProjectReady?.();
        // Dispatch event to notify Layout to call handleNewProject
        window.dispatchEvent(new Event('autosave-new-project-ready'));
        
        // Safety fallback: hide loading after 5 seconds if not already hidden
        setTimeout(() => {
          setIsLoading(false);
        }, 5000);
      }
    };

    initializeAutosave();
  }, [dispatch, onNewProjectReady, onRestoreComplete]);

  // Expose clear function for external use
  useEffect(() => {
    (window as any).__clearAutosave = clear;
  }, [clear]);

  return (
    <>
      {isLoading && <LoadingScreen message="Đang tải dữ liệu..." />}
      {children}
    </>
  );
};


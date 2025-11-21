import { useRef, useEffect, useState } from 'react';
import Header from './header';
import CodePage from '@/pages/code';
import { store } from '@/store';
import { preloadImages } from '@/utils/imagePreloader';

// Define command types
export type Command =
  | { type: 'move'; steps: number }
  | { type: 'turn'; angle: number }
  | { type: 'goto'; x: number; y: number }
  | { type: 'show' }
  | { type: 'play_sound'; sound: string }
  | { type: 'event_whenFlagClicked' }
  | { type: 'event_whenKeyPressed'; key: string }
  | { type: 'event_whenThisSpriteClicked' }
  | { type: 'event_whenBackdropSwitchesTo'; backdrop: string }
  | { type: 'event_whenGreaterThan'; sensor: string; value: number }
  | { type: 'event_whenBroadCastReceived'; message?: string }
  | { type: 'event_broadcast'; message?: string }
  | { type: 'event_broadCastAndWait'; message?: string }
  | { type: 'repeat'; count: number; commands: Command[] };

const Layout = () => {
  // const [isElectron] = useState(!!window.ipcRenderer);
  const [shouldLoadNewProject, setShouldLoadNewProject] = useState(false);

  // Ref to access CodePage handlers
  const codePageHandlersRef = useRef<{
    handleSaveProject: () => void;
    handleUploadClick: () => void;
    handleNewProject: () => void;
  } | null>(null);

  // Handler functions for header
  const handleSave = () => {
    codePageHandlersRef.current?.handleSaveProject();
  };

  const handleLoad = () => {
    codePageHandlersRef.current?.handleUploadClick();
  };

  const handleNew = () => {
    codePageHandlersRef.current?.handleNewProject();
  };

  // Listen for autosave restore completion signal
  useEffect(() => {
    const handleAutosaveRestoreComplete = () => {
      // Autosave was restored, don't load new project
      setShouldLoadNewProject(false);
    };

    const handleAutosaveNewProjectReady = () => {
      // No autosave or invalid data, need to load new project
      setShouldLoadNewProject(true);
    };

    window.addEventListener('autosave-restore-complete', handleAutosaveRestoreComplete);
    window.addEventListener('autosave-new-project-ready', handleAutosaveNewProjectReady);

    return () => {
      window.removeEventListener('autosave-restore-complete', handleAutosaveRestoreComplete);
      window.removeEventListener('autosave-new-project-ready', handleAutosaveNewProjectReady);
    };
  }, []);

  // Load new project when handlers are ready and autosave wasn't restored
  useEffect(() => {
    if (shouldLoadNewProject && codePageHandlersRef.current?.handleNewProject) {
      codePageHandlersRef.current.handleNewProject();
      setShouldLoadNewProject(false);
      
      // Dispatch event to notify AutosaveProvider that new project is complete
      // Use a delay to ensure handleNewProject has finished, then preload images
      setTimeout(async () => {
        // Preload all images before notifying completion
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
        console.log(`🖼️ Preloading ${imageUrls.length} images before completing new project...`);
        await preloadImages(imageUrls);
        
        // Notify completion after images are preloaded
        window.dispatchEvent(new Event('autosave-new-project-complete'));
      }, 500);
    }
  }, [shouldLoadNewProject]);

  return (
    <div className="h-screen bg-white overflow-hidden flex flex-col m-0 min-w-[1024px] min-h-[640px]">
      {/* Header - Scratch Style */}
      <Header
        onSave={handleSave}
        onLoad={handleLoad}
        onNew={handleNew}
      />

      {/* Main Content with Tabs - Takes remaining space */}
      <div className="flex-1 overflow-hidden">
        <CodePage
          onHandlersReady={(handlers) => {
            codePageHandlersRef.current = handlers;
          }}
        />
      </div>
    </div>
  );
};

export default Layout;
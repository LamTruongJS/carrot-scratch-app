import React, { useRef, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Flag, StopCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StageArea } from '@/components/StageArea';
import { CodeControls } from '@/components/CodeControls';
import { SpriteInfo } from '@/components/SpriteInfo';
import { ExecutionLog } from '@/components/ExecutionLog';

// Redux (chỉ cho basic functionality)
import { useAppDispatch, useAppSelector, useBackdropOfStage, useSelectedSprite } from '@/hooks/redux';
import { ProjectManager } from '@/utils/ProjectManager';
import { markProjectSaved } from '@/store/slices/spriteBlocksSlice';
import { stopManager } from '@/utils/stopManager';

interface CodeData {
  // State
  isRunning: boolean;
  shouldStop?: boolean;
  executionLog: string[];
  selectedSprite: any;
  projectName: string;
  isProjectModified: boolean;
  isFullscreen: boolean;
  showTouchingDebug: boolean;
  currentSprite: string;

  // Handlers
  handlers: {
    runProgram: () => Promise<void>;
    stopProgram: () => void;
    resetSprite: () => void;
    clearBlocks: () => void;
    testMicrophone: () => Promise<void>;
    handleClickSprite: (spriteId?: string) => Promise<void>;
    updateSpritePosition: (x: number, y: number) => void;
    updateSpriteAngle: (angle: number) => void;
    updateSpriteVisibility: (visible: boolean) => void;
    updateSpriteName: (name: string) => void;
    updateSpriteSize: (size: number) => void;
    handleSpriteSelectionChange: (sprite: any) => void;
    handleSpriteRemove: (spriteId: string) => void;
    handleSaveProject: () => void;
    handleUploadClick: () => void;
    setIsFullscreen: (fullscreen: boolean) => void;
    setShowTouchingDebug: (show: boolean) => void;
    getCurrentSpriteBlocks: () => any;
  };

  // Refs
  refs: {
    stageContainerRef: React.MutableRefObject<HTMLDivElement | null>;
    fileInputRef: React.MutableRefObject<HTMLInputElement | null>;
    workspaceRef: React.MutableRefObject<any>;
  };

}

interface SharedSidebarProps {
  codeData?: CodeData;
}

const SharedSidebar: React.FC<SharedSidebarProps> = ({ codeData }) => {
  const [isElectron] = useState(!!window.ipcRenderer);
  // Basic Redux state for non-Code tabs
  const backdrops = useBackdropOfStage();
  const selectedSprite = useSelectedSprite();
  const projectName = useAppSelector((state) => state.spriteBlocks.projectName);
  const dispatch = useAppDispatch();

  // Local state for basic functionality (khi không có codeData)
  const [localIsFullscreen, setLocalIsFullscreen] = useState(false);
  const localStageContainerRef = useRef<HTMLDivElement>(null);
  const localFileInputRef = useRef<HTMLInputElement>(null);

  // Basic save function for non-Code tabs
  const basicSaveProject = () => {
    try {
      ProjectManager.saveProject(
        [], // sprites
        backdrops,
        {}, // spriteBlocks
        undefined, // variables
        selectedSprite?.idForStage,
        undefined,
        projectName
      );
      dispatch(markProjectSaved({ projectName: projectName || 'Untitled Project' }));
    } catch (error) {
      console.error('Failed to save project:', error);
    }
  };

  const basicUploadClick = () => {
    localFileInputRef.current?.click();
  };

  // Determine which data to use (codeData or local basic data)
  const activeData = codeData || {
    isRunning: false,
    shouldStop: !!stopManager.shouldStop(),
    executionLog: [],
    selectedSprite,
    projectName,
    isProjectModified: false,
    isFullscreen: localIsFullscreen,
    showTouchingDebug: false,
    currentSprite: '',
    handlers: {
      runProgram: async () => { },
      stopProgram: () => { },
      resetSprite: () => { },
      clearBlocks: () => { },
      testMicrophone: async () => { },
      handleClickSprite: async (_?: string) => { },
      updateSpritePosition: (x: number, y: number) => console.log('Position:', x, y),
      updateSpriteAngle: (angle: number) => console.log('Angle:', angle),
      updateSpriteVisibility: (visible: boolean) => console.log('Visibility:', visible),
      updateSpriteName: (name: string) => console.log('Name:', name),
      updateSpriteSize: (size: number) => console.log('Size:', size),
      handleSpriteSelectionChange: (sprite: any) => console.log('Selection:', sprite),
      handleSpriteRemove: (spriteId: string) => console.log('Remove:', spriteId),
      handleSaveProject: basicSaveProject,
      handleUploadClick: basicUploadClick,
      setIsFullscreen: setLocalIsFullscreen,
      setShowTouchingDebug: () => { },
      getCurrentSpriteBlocks: () => null,
    },
    refs: {
      stageContainerRef: localStageContainerRef,
      fileInputRef: localFileInputRef,
      workspaceRef: { current: null },
    }
  };

  // Check if we're in Code tab (has codeData)
  const isCodeTab = !!codeData;

  const renderCodeControls = (isFullscreen: boolean) => isCodeTab ? (
    // Full controls for Code tab
    <CodeControls
      isRunning={activeData.isRunning}
      onRun={activeData.handlers.runProgram}
      onStop={activeData.handlers.stopProgram}
      onReset={activeData.handlers.resetSprite}
      onClear={activeData.handlers.clearBlocks}
      projectName={activeData.projectName}
      isProjectModified={activeData.isProjectModified}
      showProjectName={!isFullscreen}
    />
  ) : (
    // Basic controls for Costumes/Sounds tabs
    <div className="p-3 border-b">
      <div className="text-sm text-gray-500 text-center">
        Editor Mode
      </div>
    </div>
  );

  return (
    <>
      <div className="w-[520px] h-full bg-blue-50 border-l flex flex-col overflow-hidden">
        {/* Controls - Conditional based on tab */}
        {renderCodeControls(activeData.isFullscreen)}

        {/* Debug toggle - Only for Code tab */}
        {/* {isCodeTab && (
          <div className="p-3 border-b">
            <Button
              onClick={() => activeData.handlers.setShowTouchingDebug(!activeData.showTouchingDebug)}
              size="sm"
              variant={activeData.showTouchingDebug ? "default" : "outline"}
              className="w-full mb-2"
            >
              {activeData.showTouchingDebug ? 'Hide' : 'Show'} Touching Debug
            </Button>

            <Button
              onClick={activeData.handlers.testMicrophone}
              size="sm"
              variant="outline"
              className="w-full"
            >
              Test Microphone
            </Button>
          </div>
        )} */}

        {/* Sprite Info */}
        {activeData.selectedSprite && (
          <SpriteInfo
            sprite={activeData.selectedSprite}
            hasBlocks={isCodeTab ? !!activeData.handlers.getCurrentSpriteBlocks() : false}
            isRunning={activeData.isRunning}
            shouldStop={!!activeData.shouldStop}
          />
        )}

        {/* Hidden file input */}
        <input
          ref={activeData.refs.fileInputRef}
          type="file"
          accept=".scratch,.sb3"
          className="hidden"
        />

        {/* Stage - Always present */}
        <div className="w-full h-[calc(100%-98px)] p-1 sm:p-2 md:p-3 overflow-y-auto">
          <StageArea
            stageContainerRef={activeData.refs.stageContainerRef}
            onSpriteClick={activeData.handlers.handleClickSprite}
            onPositionChange={activeData.handlers.updateSpritePosition}
            onAngleChange={activeData.handlers.updateSpriteAngle}
            onVisibilityChange={activeData.handlers.updateSpriteVisibility}
            onFullscreen={() => activeData.handlers.setIsFullscreen(true)}
            onNameChange={activeData.handlers.updateSpriteName}
            onSizeChange={activeData.handlers.updateSpriteSize}
            onSpriteSelectionChange={activeData.handlers.handleSpriteSelectionChange}
            onSpriteRemove={activeData.handlers.handleSpriteRemove}
            isElectron={isElectron}
          />

          {/* Execution Log - Only for Code tab */}
          {isCodeTab && !isElectron && (
            <ExecutionLog logs={activeData.executionLog} />
          )}
        </div>

        {/* Sprite Status - Always present */}
        {/* {activeData.selectedSprite && <SpriteStatus sprite={activeData.selectedSprite} />} */}
      </div>

      {/* Fullscreen Dialog */}
      <Dialog open={activeData.isFullscreen} onOpenChange={activeData.handlers.setIsFullscreen}>
        <DialogContent className="!max-w-[95vw] !max-h-[95vh] w-full h-full p-4">
          {/* Control Header in Dialog */}
          <div className="flex flex-wrap items-center gap-2">
            {isCodeTab && (
              <>
                <Button
                  onClick={activeData.handlers.runProgram}
                  disabled={activeData.isRunning}
                  size="sm"
                  className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2"
                >
                  <Flag className="w-4 h-4" />
                </Button>
                <Button
                  onClick={activeData.handlers.stopProgram}
                  size="sm"
                  className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2"
                >
                  <StopCircle className="w-4 h-4" />
                </Button>
                <Button
                  onClick={activeData.handlers.resetSprite}
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
                {/* <Button
                  onClick={activeData.handlers.clearBlocks}
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  Clear
                </Button> */}
              </>
            )}
          </div>

          {/* Fullscreen Stage */}
          <div className="flex-1 overflow-hidden">
            <StageArea
              stageContainerRef={activeData.refs.stageContainerRef}
              onSpriteClick={activeData.handlers.handleClickSprite}
              onPositionChange={activeData.handlers.updateSpritePosition}
              onAngleChange={activeData.handlers.updateSpriteAngle}
              onVisibilityChange={activeData.handlers.updateSpriteVisibility}
              onFullscreen={() => activeData.handlers.setIsFullscreen(false)}
              onSizeChange={activeData.handlers.updateSpriteSize}
              isFullscreen={true}
              CodeControls={renderCodeControls(true)}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SharedSidebar;
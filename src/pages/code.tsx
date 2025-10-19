import React, { useEffect } from 'react';
import BlocklyWorkspace from '@/utils/BlocklyWorkspace';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CostumesPage from '@/pages/costumes';
import SoundsPage from '@/pages/sounds';
import SharedSidebar from '@/components/SharedSidebar';

// Custom hook
import { useCodeLogic } from '@/hooks/useCodeLogic';
import { Brush, ChartNoAxesGantt, Volume2 } from 'lucide-react';
import { useI18n } from '@/contexts/i18nContext';

interface CodePageProps {
  onHandlersReady?: (handlers: {
    handleSaveProject: () => void;
    handleUploadClick: () => void;
    handleNewProject: () => void;
  }) => void;
}

const CodePage: React.FC<CodePageProps> = ({ onHandlersReady }) => {
  const { t } = useI18n();

  // Use custom hook for all business logic
  const {
    // State
    selectedSprite,
    projectName,
    isProjectModified,
    isRunning,
    executionLog,
    currentSprite,
    spriteBlocks,
    isFullscreen,
    showTouchingDebug,
    sprites,

    // Handlers
    handlers,

    // Refs
    refs,

    // Helper functions
    convertMouseToStageCoordinates,
    getSpriteHitbox,
    isPointInRotatedSprite,
  } = useCodeLogic();

  // Expose handlers to parent component
  useEffect(() => {
    if (onHandlersReady) {
      onHandlersReady({
        handleSaveProject: handlers.handleSaveProject,
        handleUploadClick: handlers.handleUploadClick,
        handleNewProject: handlers.handleNewProject,
      });
    }
  }, [
    handlers.handleSaveProject,
    handlers.handleUploadClick,
    handlers.handleNewProject,
    onHandlersReady,
    selectedSprite,
    handlers.handleSpriteBlocksChange,
  ]);

  // Create code data object for SharedSidebar
  const codeData = {
    // State
    isRunning,
    executionLog,
    selectedSprite,
    projectName: projectName || t.code.untitledProject,
    isProjectModified,
    isFullscreen,
    showTouchingDebug,
    currentSprite,

    // Handlers
    handlers,

    // Refs
    refs,

    // Helper functions (if needed by SharedSidebar)
    convertMouseToStageCoordinates,
    getSpriteHitbox,
    isPointInRotatedSprite,
  };

  const renderCodeTab = () => (
    <div className="flex-1 h-full bg-white border-r">
      <BlocklyWorkspace
        onWorkspaceChange={(_, clearWorkspace, workspace) => {
          handlers.setClearWorkspaceFunction(() => clearWorkspace);
          refs.workspaceRef.current = workspace;
        }}
        onExecuteWhenClickBlock={handlers.handleExecuteCommandWhenClickBlock}
        currentSprite={currentSprite}
        spriteBlocks={spriteBlocks}
        onSpriteBlocksChange={handlers.handleSpriteBlocksChange}
        sprites={sprites}
      />
    </div>
  );

  return (
    <div className="flex h-full w-full bg-gray-50 overflow-hidden">
      <Tabs defaultValue="code" className="flex flex-col flex-1 h-full overflow-hidden">
        {/* Tabs Navigation */}
        <div className="bg-[#E9F1FC] border-b border-gray-200 flex-shrink-0">
          <TabsList className="h-12 bg-transparent p-0 rounded-none w-auto">
            <TabsTrigger
              value="code"
              className="
                h-12 px-4 md:px-6 rounded-none border-r border-gray-200 bg-transparent 
                data-[state=active]:bg-white data-[state=active]:text-[#4C97FF] 
                data-[state=active]:shadow-none data-[state=active]:border-b-2 
                data-[state=active]:border-b-[#4C97FF] text-gray-600 hover:bg-gray-50
                flex items-center gap-2 font-medium text-sm md:text-base
              "
            >
              <ChartNoAxesGantt className="w-5 h-5 md:w-6 md:h-6" />
              <span className="hidden sm:inline">{t.tabs.code}</span>
              <span className="sm:hidden">{t.tabs.code}</span>
            </TabsTrigger>
            <TabsTrigger
              value="costumes"
              className="
                h-12 px-4 md:px-6 rounded-none border-r border-gray-200 bg-transparent 
                data-[state=active]:bg-white data-[state=active]:text-[#4C97FF] 
                data-[state=active]:shadow-none data-[state=active]:border-b-2 
                data-[state=active]:border-b-[#4C97FF] text-gray-600 hover:bg-gray-50
                flex items-center gap-2 font-medium text-sm md:text-base
              "
            >
              <Brush className="w-5 h-5 md:w-6 md:h-6" />
              <span className="hidden sm:inline">{t.tabs.costumes}</span>
              <span className="sm:hidden">{t.tabs.costumes.slice(0, 4)}</span>
            </TabsTrigger>
            <TabsTrigger
              value="sounds"
              className="
                h-12 px-4 md:px-6 rounded-none bg-transparent 
                data-[state=active]:bg-white data-[state=active]:text-[#4C97FF] 
                data-[state=active]:shadow-none data-[state=active]:border-b-2 
                data-[state=active]:border-b-[#4C97FF] text-gray-600 hover:bg-gray-50
                flex items-center gap-2 font-medium text-sm md:text-base
              "
            >
              <Volume2 className="w-5 h-5 md:w-6 md:h-6" />
              <span className="hidden sm:inline">{t.tabs.sounds}</span>
              <span className="sm:hidden">{t.tabs.sounds.slice(0, 3)}</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab Content - Takes remaining space */}
        <div className="flex-1 bg-white overflow-hidden">
          <TabsContent value="code" className="h-full m-0 p-0">
            {renderCodeTab()}
          </TabsContent>
          <TabsContent value="costumes" className="h-full m-0 p-0 flex w-full overflow-hidden">
            <CostumesPage />
          </TabsContent>
          <TabsContent value="sounds" className="h-full m-0 p-0 flex w-full overflow-hidden">
            <SoundsPage />
          </TabsContent>
        </div>
      </Tabs>

      {/* SharedSidebar với codeData */}
      <SharedSidebar codeData={codeData} />
    </div>
  );
};

export default CodePage;
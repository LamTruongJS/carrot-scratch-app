import { useRef } from 'react';
import Header from './header';
import CodePage from '@/pages/code';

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
import React from 'react';
import { Button } from '@/components/ui/button';
import { RotateCcw, Flag, StopCircle } from 'lucide-react';
import { useI18n } from '@/contexts/i18nContext';

interface CodeControlsProps {
  isRunning: boolean;
  onRun: () => void;
  onStop: () => void;
  onReset: () => void;
  onClear: () => void;
  projectName?: string;
  isProjectModified?: boolean;
  showProjectName?: boolean;
}

export const CodeControls: React.FC<CodeControlsProps> = ({
  isRunning,
  onRun,
  onStop,
  onReset,
  // onClear,
  projectName,
  isProjectModified,
  showProjectName = true,
}) => {
  const { t } = useI18n();
  return (
    <div className="px-3 py-2 border-b flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={onRun}
            disabled={isRunning}
            size="sm"
            className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2"
          >
            <Flag className="w-4 h-4" />
          </Button>
          <Button
            onClick={onStop}
            size="sm"
            className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2"
            title={t.ui.stopAllScripts}
          >
            <StopCircle className="w-4 h-4" />
          </Button>
          <Button
            onClick={onReset}
            size="sm"
            variant="outline"
            className="flex items-center gap-2"
            title={t.ui.resetSprite}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
        {
          showProjectName && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              {projectName && <span>{projectName}</span>}
              {isProjectModified && <span className="text-orange-500">●</span>}
            </div>
          )
        }
      </div>

    </div>
  );
};
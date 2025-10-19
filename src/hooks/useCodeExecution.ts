import { useState, useCallback } from 'react';
import { useAppDispatch } from '@/hooks/redux';
import { updateSpriteSelected } from '@/store/slices/spriteSlice';
import { stopAllSounds } from '@/utils/audioManager';
import type { SpriteOfStage } from '@/types';

export const useCodeExecution = () => {
  const [isRunning, setIsRunning] = useState(false);
  // const [shouldStop, setShouldStop] = useState(false);
  const [executionLog, setExecutionLog] = useState<string[]>([]);
  const dispatch = useAppDispatch();

  const updateSpriteSelectedState = useCallback(
    (selectedSpriteRef: any, update: Partial<SpriteOfStage>) => {
      if (!selectedSpriteRef.current || !selectedSpriteRef.current.idForStage || !update) {
        return;
      }
      dispatch(
        updateSpriteSelected({
          id: selectedSpriteRef.current.idForStage,
          update,
        }),
      );
    },
    [dispatch],
  );

  // New: update by explicit sprite id (stable across async callbacks)
  const updateSpriteById = useCallback(
    (id: string | undefined, update: Partial<SpriteOfStage>) => {
      if (!id || !update) return;
      dispatch(updateSpriteSelected({ id, update }));
    },
    [dispatch],
  );

  const stopProgram = useCallback(
    (selectedSpriteRef: any) => {
      // setShouldStop(true);
      setIsRunning(false);
      stopAllSounds();

      if (selectedSpriteRef.current) {
        updateSpriteSelectedState(selectedSpriteRef, {
          ...selectedSpriteRef.current,
          isMoving: false,
          message: '',
          messageType: null,
        });
      }

      setExecutionLog((prev) => [...prev, 'Program stopped immediately']);
      // setTimeout(() => setShouldStop(false), 100);
    },
    [updateSpriteSelectedState],
  );

  return {
    isRunning,
    setIsRunning,
    // shouldStop,
    // setShouldStop,
    executionLog,
    setExecutionLog,
    updateSpriteSelectedState,
    updateSpriteById,
    stopProgram,
  };
};

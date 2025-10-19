import { useAppSelector, useAppDispatch } from '@/hooks/redux';
import {
  updateSpriteBlocks,
  clearSpriteBlocks,
  clearAllBlocks,
  removeSpriteBlocks,
  duplicateSpriteBlocks,
  loadProject,
  markProjectSaved,
  setProjectName,
  resetProject,
} from '@/store/slices/spriteBlocksSlice';
import { ProjectManager, type ProjectData } from '@/utils/ProjectManager';

export const useSpriteBlocks = () => {
  const dispatch = useAppDispatch();
  const spriteBlocks = useAppSelector((state) => state.spriteBlocks.blocks);
  const projectName = useAppSelector((state) => state.spriteBlocks.projectName);
  const lastSaved = useAppSelector((state) => state.spriteBlocks.lastSaved);
  const isModified = useAppSelector((state) => state.spriteBlocks.isModified);

  const updateBlocks = (spriteId: string, blocks: any) => {
    dispatch(updateSpriteBlocks({ spriteId, blocks }));
  };

  const clearBlocks = (spriteId: string) => {
    dispatch(clearSpriteBlocks(spriteId));
  };

  const clearAll = () => {
    dispatch(clearAllBlocks());
  };

  const removeBlocks = (spriteId: string) => {
    dispatch(removeSpriteBlocks(spriteId));
  };

  const duplicateBlocks = (fromSpriteId: string, toSpriteId: string) => {
    dispatch(duplicateSpriteBlocks({ fromSpriteId, toSpriteId }));
  };

  const loadProjectData = (projectData: ProjectData) => {
    dispatch(loadProject({ projectData }));
  };

  const saveProject = (
    sprites: any[],
    backdrops: any[],
    variables?: any,
    selectedSpriteId?: string,
    selectedBackdropId?: string,
    customProjectName?: string,
  ) => {
    ProjectManager.saveProject(
      sprites,
      backdrops,
      spriteBlocks,
      variables,
      selectedSpriteId,
      selectedBackdropId,
      customProjectName || projectName,
    );
    dispatch(markProjectSaved({ projectName: customProjectName || projectName }));
  };

  const loadProjectFromFile = async (file: File): Promise<ProjectData> => {
    const projectData = await ProjectManager.loadProject(file);
    dispatch(loadProject({ projectData }));
    return projectData;
  };

  const getBlocks = (spriteId: string) => {
    return spriteBlocks[spriteId] || null;
  };

  const hasBlocks = (spriteId: string) => {
    return !!spriteBlocks[spriteId];
  };

  const getAllBlocks = () => {
    return spriteBlocks;
  };

  const updateProjectName = (name: string) => {
    dispatch(setProjectName(name));
  };

  const markSaved = (name?: string) => {
    dispatch(markProjectSaved({ projectName: name }));
  };

  const resetProjectState = () => {
    dispatch(resetProject());
  };

  const exportProject = () => {
    return {
      spriteBlocks,
      projectName,
      lastSaved,
      isModified,
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
  };

  const createBackup = (sprites: any[], backdrops: any[]) => {
    return ProjectManager.createBackup(sprites, backdrops, spriteBlocks);
  };

  return {
    // Data
    spriteBlocks,
    projectName,
    lastSaved,
    isModified,

    // Actions
    updateBlocks,
    clearBlocks,
    clearAll,
    removeBlocks,
    duplicateBlocks,
    loadProjectData,

    // Project operations
    saveProject,
    loadProjectFromFile,
    updateProjectName,
    markSaved,
    resetProjectState,

    // Getters
    getBlocks,
    hasBlocks,
    getAllBlocks,

    // Utils
    exportProject,
    createBackup,
  };
};

import { useCallback, useEffect, useState } from 'react';
import {
  createVariable,
  setVariable,
  changeVariable,
  deleteVariable,
  renameVariable,
  addToList,
  deleteFromList,
  insertToList,
  replaceInList,
  removeSpriteVariables,
  getVariableState,
  subscribeToVariables,
  type VariableState,
} from '@/utils/variableManager';

export const useVariables = (currentSpriteId?: string) => {
  const [variables, setVariables] = useState<VariableState>(getVariableState());

  // Subscribe to variable state changes
  useEffect(() => {
    const unsubscribe = subscribeToVariables(setVariables);
    return unsubscribe;
  }, []);

  const getVariableScope = useCallback((name: string) => {
    // Check sprite-specific variables first
    if (currentSpriteId && variables.spriteVariables[currentSpriteId]?.[name]) {
      return { isGlobal: false, spriteId: currentSpriteId };
    }
    // Then check global variables
    if (variables.globalVariables[name]) {
      return { isGlobal: true, spriteId: undefined };
    }
    // Default to global if not found, or if no currentSpriteId
    return { isGlobal: true, spriteId: undefined };
  }, [currentSpriteId, variables.spriteVariables, variables.globalVariables]);

  const getListScope = useCallback((name: string) => {
    // Check sprite-specific lists first
    if (currentSpriteId && variables.spriteVariables[currentSpriteId]?.[name]) {
      return { isGlobal: false, spriteId: currentSpriteId };
    }
    // Then check global lists
    if (variables.globalVariables[name]) {
      return { isGlobal: true, spriteId: undefined };
    }
    // Default to global if not found, or if no currentSpriteId
    return { isGlobal: true, spriteId: undefined };
  }, [currentSpriteId, variables.spriteVariables, variables.globalVariables]);

  const create = useCallback((name: string, isGlobal: boolean, type: 'variable' | 'list') => {
    const spriteId = isGlobal ? undefined : currentSpriteId;
    createVariable(name, isGlobal, spriteId, type);
  }, [currentSpriteId]);

  const set = useCallback((name: string, value: any) => {
    const { isGlobal, spriteId } = getVariableScope(name);
    setVariable(name, value, isGlobal, spriteId);
  }, [getVariableScope]);

  const get = useCallback((name: string): any => {
    const { isGlobal, spriteId } = getVariableScope(name);
    if (isGlobal) {
      return variables.globalVariables[name]?.value ?? '';
    } else if (spriteId) {
      return variables.spriteVariables[spriteId]?.[name]?.value ?? '';
    }
    return '';
  }, [getVariableScope, variables.globalVariables, variables.spriteVariables]);

  const change = useCallback((name: string, changeValue: number) => {
    const { isGlobal, spriteId } = getVariableScope(name);
    changeVariable(name, changeValue, isGlobal, spriteId);
  }, [getVariableScope]);

  const remove = useCallback((name: string, isList: boolean) => {
    const { isGlobal, spriteId } = isList ? getListScope(name) : getVariableScope(name);
    deleteVariable(name, isGlobal, spriteId);
  }, [getVariableScope, getListScope]);


  const add = useCallback((name: string, item: any) => {
    const { isGlobal, spriteId } = getListScope(name);
    addToList(name, item, isGlobal, spriteId);
  }, [getListScope]);

  const removeListItem = useCallback((name: string, index: string | number) => {
    const { isGlobal, spriteId } = getListScope(name);
    deleteFromList(name, index, isGlobal, spriteId);
  }, [getListScope]);

  const insertListItem = useCallback((name: string, index: number, item: any) => {
    const { isGlobal, spriteId } = getListScope(name);
    insertToList(name, index, item, isGlobal, spriteId);
  }, [getListScope]);

  const replaceListItem = useCallback((name: string, index: string | number, item: any) => {
    const { isGlobal, spriteId } = getListScope(name);
    replaceInList(name, index, item, isGlobal, spriteId);
  }, [getListScope]);

  const getListItem = useCallback((name: string, index: string | number): any => {
    const { isGlobal, spriteId } = getListScope(name);
    let list: any[] | undefined;
    if (isGlobal) {
      list = variables.globalVariables[name]?.value as any[];
    } else if (spriteId) {
      list = variables.spriteVariables[spriteId]?.[name]?.value as any[];
    }
    if (!list || list.length === 0) return '';

    let targetIndex: number;
    if (index === 'first') {
      targetIndex = 0;
    } else if (index === 'last') {
      targetIndex = list.length - 1;
    } else if (index === 'random' || index === 'any') {
      targetIndex = Math.floor(Math.random() * list.length);
    } else {
      targetIndex = Number(index) - 1;
    }

    if (targetIndex >= 0 && targetIndex < list.length) {
      return list[targetIndex];
    }
    return '';
  }, [getListScope, variables.globalVariables, variables.spriteVariables]);

  const getListLength = useCallback((name: string): number => {
    const { isGlobal, spriteId } = getListScope(name);
    if (isGlobal) {
      return (variables.globalVariables[name]?.value as any[])?.length ?? 0;
    } else if (spriteId) {
      return (variables.spriteVariables[spriteId]?.[name]?.value as any[])?.length ?? 0;
    }
    return 0;
  }, [getListScope, variables.globalVariables, variables.spriteVariables]);

  const listContains = useCallback((name: string, item: any): boolean => {
    const { isGlobal, spriteId } = getListScope(name);
    let list: any[] | undefined;
    if (isGlobal) {
      list = variables.globalVariables[name]?.value as any[];
    } else if (spriteId) {
      list = variables.spriteVariables[spriteId]?.[name]?.value as any[];
    }
    if (!list) return false;
    return list.includes(item);
  }, [getListScope, variables.globalVariables, variables.spriteVariables]);

  const removeSpriteVariablesAction = useCallback((spriteId: string) => {
    removeSpriteVariables(spriteId);
  }, []);

  const rename = useCallback((oldName: string, newName: string) => {
    const { isGlobal, spriteId } = getVariableScope(oldName);
    renameVariable(oldName, newName, isGlobal, spriteId);
  }, [getVariableScope]);

  const deleteVar = useCallback((name: string) => {
    const { isGlobal, spriteId } = getVariableScope(name);
    deleteVariable(name, isGlobal, spriteId);
  }, [getVariableScope]);

  return {
    variables, // Expose the raw state for direct access where needed (e.g., Blockly dropdowns)
    createVariable: create,
    setVariable: set,
    getVariable: get,
    changeVariable: change,
    deleteVariable: remove,
    renameVariable: rename,
    deleteVariableDirect: deleteVar,
    addToList: add,
    deleteFromList: removeListItem,
    insertToList: insertListItem,
    replaceInList: replaceListItem,
    getItemFromList: getListItem,
    getListLength: getListLength,
    listContains: listContains,
    removeSpriteVariables: removeSpriteVariablesAction,
    getVariableScope,
    getListScope,
  };
};


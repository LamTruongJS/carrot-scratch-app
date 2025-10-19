// src/hooks/redux.ts
import type { AppDispatch, RootState } from '@/store';
import { type TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { shallowEqual } from 'react-redux';

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Sprite selectors
export const useAllSprites = () => useAppSelector((state) => state.sprite.sprites);
export const useSpritesOfStage = () => useAppSelector((state) => state.sprite.spritesOfStage);
export const useSelectedSprite = () =>
  useAppSelector((state) => state.sprite.selectedSprite, shallowEqual);

export const useAllBackdrops = () => useAppSelector((state) => state.backdrop.backdrops);
export const useBackdropOfStage = () => useAppSelector((state) => state.backdrop.backdropOfStage);
export const useSelectedBackdrop = () =>
  useAppSelector((state) => state.backdrop.selectedBackdrop, shallowEqual);

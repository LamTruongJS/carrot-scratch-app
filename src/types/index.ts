export interface Command {
  id: string;
  type: string;
  steps?: number;
  angle?: number;
  x?: number;
  y?: number;
  sound?: string;
  count?: number;
  commands?: Command[];
  key?: string;
  backdrop?: string;
  sensor?: string;
  value?: number;
  message?: string;
}

// export interface SpriteState {
//   x: number;
//   y: number;
//   angle: number;
//   isMoving: boolean;
//   visible: boolean;
//   size: number;
//   costume: string;
//   effects: {
//     color: number;
//     fisheye: number;
//     whirl: number;
//     pixelate: number;
//     mosaic: number;
//     brightness: number;
//     ghost: number;
//   };
//   layer: number;
//   message: string;
//   messageType: string | null;
//   messageTimeout?: number;
//   rotationStyle: 'left-right' | "don't rotate" | 'all around';
//   backdrop?: string;
// }

export interface BlockPosition {
  x: number;
  y: number;
}

export interface DroppedBlock extends Command {
  position: BlockPosition;
  connectedTo?: string;
  connectedFrom?: string[];
}

export interface BlockGroup {
  id: string;
  blocks: DroppedBlock[];
  eventBlock?: DroppedBlock;
}
export interface Sound {
  id: string;
  name: string;
  url: string;
  duration?: number;
  format?: string;
}

export interface Costume {
  id: string;
  name: string;
  url: string;
  format: string;
  
  // Transform Properties
  scaleX?: number;
  scaleY?: number;
  rotation?: number;
  flipX?: boolean;
  flipY?: boolean;
  centerX?: number;
  centerY?: number;
  
  // Visual Effects
  opacity?: number;
  brightness?: number;
  tint?: string;
  
  // Display Settings
  zIndex?: number;
  blendMode?: string;
}

export interface Sprite {
  id: string;
  name: string;
  // image: string;
  category: string[];
  costumes: Costume[];
  currentCostumes: Costume;
  // totalCostumes: number;
  sounds: Sound[];
  currentSound?: Sound;
}

export interface SpriteOfStage extends Sprite {
  idForStage: string;
  rotation: number;
  size: number;
  visible?: boolean;
  isMoving?: boolean;
  moveSpeed?: number;
  show: boolean;
  defaultWidth?: number;
  defaultHeight?: number;
  draggable?: boolean;
  zIndex?: number; // Để quản lý thứ tự hiển thị
  opacity?: number;
  tint?: string;
  width?: number;
  height?: number;
  x: number;
  y: number;
  screenX: number;
  screenY: number;
  angle: number;
  // costume: string;
  effects: {
    color: number;
    fisheye: number;
    whirl: number;
    pixelate: number;
    mosaic: number;
    brightness: number;
    ghost: number;
  };
  layer: number;
  message: string;
  messageType: string | null;
  messageTimeout?: number;
  backdrop?: string;

  // Sound properties
  volume?: number; // 0-100
  pitch?: number; // -24 to +24 semitones
  pan?: number; // -100 (left) to +100 (right)

  rotationStyle?: RotationStyle; // THÊM property này
  visualAngle?: number; // Góc hiển thị thực tế (khác với logic angle)
}

export interface Backdrop {
  id: string;
  name: string;
  image: string;
  category: string[];
}

export interface BackdropOfStage extends Backdrop {
  idForStage: string;
}

export type RotationStyle = 'all around' | 'left-right' | "don't rotate";

export interface CostumesTransform {
  name: string;
  image: string;
  category: string;
  tags: string[];
  rotationCenterX: number;
  rotationCenterY: number;
  dataFormat: string;
  assetId: string;
  md5ext: string;
}

export interface SoundsTransform {
  name: string;
  tags: string[];
  assetId: string;
  dataFormat: string;
  md5ext: string;
  sampleCount: number;
  rate: number;
}

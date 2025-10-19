import React from 'react';
import { Layer, Rect, Circle, Group } from 'react-konva';

interface Char02Props {
  show: boolean;
  screenX: number;
  screenY: number;
  stageWidth: number;
  stageHeight: number;
  rotation?: number; // Góc xoay (degrees)
  size?: number; // Tỷ lệ kích thước (1 = 100%, 0.5 = 50%, 2 = 200%)
  onClickSprite: () => void;
}

const Char02: React.FC<Char02Props> = ({
  show,
  screenX,
  screenY,
  stageWidth,
  stageHeight,
  rotation = 0,
  size = 1,
  onClickSprite,
}) => {
  return (
    <Layer>
      {/* Background */}
      <Rect x={0} y={0} width={stageWidth} height={stageHeight} fill="#e6f3ff" />

      {/* Sprite - Cat representation */}
      {show && (
        <Group
          x={screenX}
          y={screenY}
          rotation={rotation}
          scaleX={size}
          scaleY={size}
          offsetX={0} // Đặt điểm xoay tại tâm sprite
          offsetY={0}
          onClick={onClickSprite}
        >
          {/* Cat body */}
          <Circle x={0} y={0} radius={20} fill="#ff9500" stroke="#e67e00" strokeWidth={2} />

          {/* Cat ears */}
          <Circle x={-12} y={-15} radius={8} fill="#ff9500" stroke="#e67e00" strokeWidth={1} />
          <Circle x={12} y={-15} radius={8} fill="#ff9500" stroke="#e67e00" strokeWidth={1} />

          {/* Cat inner ears */}
          <Circle x={-12} y={-15} radius={4} fill="#ffb347" />
          <Circle x={12} y={-15} radius={4} fill="#ffb347" />

          {/* Cat eyes */}
          <Circle x={-7} y={-5} radius={3} fill="#000" />
          <Circle x={7} y={-5} radius={3} fill="#000" />

          {/* Cat eye highlights */}
          <Circle x={-6} y={-6} radius={1} fill="#fff" />
          <Circle x={8} y={-6} radius={1} fill="#fff" />

          {/* Cat nose */}
          <Circle x={0} y={2} radius={1.5} fill="#ff69b4" />

          {/* Cat mouth */}
          <Circle x={0} y={5} radius={1} fill="#000" />

          {/* Cat whiskers */}
          <Rect x={-15} y={0} width={8} height={0.5} fill="#000" />
          <Rect x={-15} y={3} width={8} height={0.5} fill="#000" />
          <Rect x={7} y={0} width={8} height={0.5} fill="#000" />
          <Rect x={7} y={3} width={8} height={0.5} fill="#000" />

          {/* Cat tail - positioned to show direction */}
          <Circle x={-25} y={10} radius={6} fill="#ff9500" stroke="#e67e00" strokeWidth={1} />
          <Circle x={-30} y={15} radius={4} fill="#ff9500" stroke="#e67e00" strokeWidth={1} />

          {/* Direction indicator - arrow pointing forward */}
          <Group>
            {/* Arrow body */}
            <Rect
              x={15}
              y={-2}
              width={12}
              height={4}
              fill="rgba(0, 100, 255, 0.6)"
              cornerRadius={2}
            />
            {/* Arrow head */}
            <Circle x={30} y={0} radius={3} fill="rgba(0, 100, 255, 0.8)" />
            <Rect x={27} y={-3} width={6} height={2} fill="rgba(0, 100, 255, 0.8)" rotation={45} />
            <Rect x={27} y={1} width={6} height={2} fill="rgba(0, 100, 255, 0.8)" rotation={-45} />
          </Group>

          {/* Cat stripes for more detail */}
          <Rect x={-8} y={-10} width={16} height={1} fill="#e67e00" />
          <Rect x={-8} y={-5} width={16} height={1} fill="#e67e00" />
          <Rect x={-8} y={0} width={16} height={1} fill="#e67e00" />
          <Rect x={-8} y={5} width={16} height={1} fill="#e67e00" />
        </Group>
      )}
    </Layer>
  );
};

export default Char02;

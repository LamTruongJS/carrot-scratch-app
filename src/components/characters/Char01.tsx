import React from 'react';

interface Char01Props {
  show: boolean;
  screenX: number;
  screenY: number;
  stageWidth: number;
  stageHeight: number;
  stageRef: any;
}

const Char01: React.FC<Char01Props> = () => {
  return (
    <div className="absolute inset-0 opacity-20">
      <svg width="100%" height="100%">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#red" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  );
};

export default Char01;

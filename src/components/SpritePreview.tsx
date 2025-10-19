import React from 'react';
import type { SpriteOfStage } from '@/types';

interface SpritePreviewProps {
    sprite?: SpriteOfStage | null;
    className?: string;
    size?: number; // px
    blur?: number; // px
    opacity?: number; // 0-1
}

const SpritePreview: React.FC<SpritePreviewProps> = ({ sprite, className, size = 72, blur = 2, opacity = 0.8 }) => {
    const imageUrl = sprite?.currentCostumes?.url || '';
    const spriteName = sprite?.name || '';

    return (
        <div
            className={className}
            style={{
                width: size,
                height: size,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                userSelect: 'none',
                opacity,
            }}
            title={spriteName}
        >
            {imageUrl ? (
                <img
                    src={imageUrl}
                    alt={spriteName}
                    style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                        imageRendering: 'auto',
                        filter: `blur(${blur}px)`
                    }}
                    onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                    }}
                />
            ) : (
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#888',
                        fontSize: 12,
                    }}
                >
                    {spriteName ? spriteName[0] : '🧩'}
                </div>
            )}
        </div>
    );
};

export default SpritePreview;


import React from 'react';
import type { SpriteOfStage } from '@/types';
import { Badge } from './ui/badge';
import { useI18n } from '@/contexts/i18nContext';

interface SpriteInfoProps {
    sprite: SpriteOfStage;
    hasBlocks: boolean;
    isRunning: boolean;
    shouldStop: boolean;
}

export const SpriteInfo: React.FC<SpriteInfoProps> = ({
    sprite,
    // hasBlocks,
    isRunning,
    shouldStop,
}) => {
    const { t } = useI18n();
    return (
        <>
            {/* Sprite Selection Info */}
            <div className="p-3 border-b">
                <div className="flex items-center justify-between gap-2 text-sm text-gray-600">
                    <div className="font-medium">{t.ui.currentSpriteLabel || 'Current Sprite'}: <Badge variant="default">{sprite?.name}</Badge></div>
                    {/* <div>Blocks: {hasBlocks ? 'Saved' : 'Empty'}</div> */}
                    <div className="text-xs text-gray-500 mt-1">
                        {isRunning && <span className="text-green-600">● {t.ui.runningLabel || 'Running'}</span>}
                        {shouldStop && <span className="text-red-600">● {t.ui.stoppingLabel || 'Stopping'}</span>}
                        {!isRunning && !shouldStop && <span className="text-gray-400">● {t.sprite.ready}</span>}
                    </div>
                </div>
            </div>
        </>
    );
};

interface SpriteStatusProps {
    sprite: SpriteOfStage;
}

export const SpriteStatus: React.FC<SpriteStatusProps> = ({ sprite }) => {
    const { t } = useI18n();
    return (
        <div className="bg-gray-50 border-t p-3">
            <div className="text-sm text-gray-600 space-y-1">
                <div>
                    {(t.sprite.position || 'Position')}: ({Math.round(sprite.x)}, {Math.round(sprite.y)})
                </div>
                <div>{t.ui.angleLabel || 'Angle'}: {Math.round(sprite.angle)}°</div>
                <div>{t.sprite.size || 'Size'}: {sprite.size}%</div>
                <div>{t.sprite.visible || 'Visible'}: {sprite.visible ? (t.common.yes) : (t.common.no)}</div>
                <div>{t.ui.statusLabel || 'Status'}: {sprite.isMoving ? (t.ui.movingLabel || 'Moving') : (t.ui.idleLabel || 'Idle')}</div>
            </div>
        </div>
    );
};
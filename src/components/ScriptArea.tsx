import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  ArrowUp,
  RotateCw,
  RotateCcw,
  Target,
  Repeat,
  X,
  Flag,
  Keyboard,
  MousePointer2,
  Mic,
  Mail,
  Send,
  SendHorizontal,
  Image,
} from 'lucide-react';
import type { Command } from '@/layouts/index';

interface ScriptAreaProps {
  commands: Command[];
  onRemoveCommand: (index: number) => void;
  isRunning: boolean;
}

export const ScriptArea: React.FC<ScriptAreaProps> = ({ commands, onRemoveCommand, isRunning }) => {
  const getCommandDisplay = (command: Command, index: number) => {
    const getIcon = () => {
      switch (command.type) {
        case 'move':
          return ArrowUp;
        case 'turn':
          return command.angle > 0 ? RotateCw : RotateCcw;
        case 'goto':
          return Target;
        case 'repeat':
          return Repeat;
        case 'event_whenFlagClicked':
          return Flag;
        case 'event_whenKeyPressed':
          return Keyboard;
        case 'event_whenThisSpriteClicked':
          return MousePointer2;
        case 'event_whenBackdropSwitchesTo':
          return Image;
        case 'event_whenGreaterThan':
          return Mic;
        case 'event_whenBroadCastReceived':
          return Mail;
        case 'event_broadcast':
          return Send;
        case 'event_broadCastAndWait':
          return SendHorizontal;
        default:
          return ArrowUp;
      }
    };

    const getLabel = () => {
      switch (command.type) {
        case 'move':
          return `Move ${command.steps} steps`;
        case 'turn':
          return `Turn ${command.angle > 0 ? 'right' : 'left'} ${Math.abs(command.angle)}°`;
        case 'goto':
          return `Go to (${command.x}, ${command.y})`;
        case 'repeat':
          return `Repeat ${command.count} times`;
        case 'event_whenFlagClicked':
          return 'when ⚑ clicked';
        case 'event_whenKeyPressed':
          return `when key [${command.key}] pressed`;
        case 'event_whenThisSpriteClicked':
          return 'when this sprite clicked';
        case 'event_whenBackdropSwitchesTo':
          return `when backdrop switches to [${command.backdrop}]`;
        case 'event_whenGreaterThan':
          return `when ${command.sensor} > ${command.value}`;
        case 'event_whenBroadCastReceived':
          return `when I receive [${command.message || 'message'}]`;
        case 'event_broadcast':
          return `broadcast [${command.message || 'message'}]`;
        case 'event_broadCastAndWait':
          return `broadcast [${command.message || 'message'}] and wait`;
        default:
          return 'Unknown command';
      }
    };

    const getColor = () => {
      switch (command.type) {
        case 'move':
          return 'bg-blue-100 border-blue-300 text-blue-800';
        case 'turn':
          return 'bg-green-100 border-green-300 text-green-800';
        case 'goto':
          return 'bg-purple-100 border-purple-300 text-purple-800';
        case 'repeat':
          return 'bg-orange-100 border-orange-300 text-orange-800';
        case 'event_whenFlagClicked':
        case 'event_whenKeyPressed':
        case 'event_whenThisSpriteClicked':
        case 'event_whenBackdropSwitchesTo':
        case 'event_whenGreaterThan':
        case 'event_whenBroadCastReceived':
        case 'event_broadcast':
        case 'event_broadCastAndWait':
          return 'bg-yellow-100 border-yellow-300 text-yellow-800';
        default:
          return 'bg-gray-100 border-gray-300 text-gray-800';
      }
    };

    const IconComponent = getIcon();

    return (
      <Card key={index} className={`${getColor()} border-2 transition-all`}>
        <CardContent className="p-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-xs font-bold">
                {index + 1}
              </div>
              <IconComponent className="w-4 h-4" />
              <span className="text-sm font-medium">{getLabel()}</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="w-5 h-5 p-0 hover:bg-red-200"
              onClick={() => onRemoveCommand(index)}
              disabled={isRunning}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>

          {/* Show nested commands for repeat blocks */}
          {command.type === 'repeat' && command.commands.length > 0 && (
            <div className="mt-2 ml-6 space-y-1">
              {command.commands.map((nestedCmd, nestedIndex) => (
                <div
                  key={nestedIndex}
                  className="text-xs text-gray-600 flex items-center space-x-1"
                >
                  <span className="w-2 h-2 bg-current rounded-full opacity-50"></span>
                  <span>{getNestedCommandLabel(nestedCmd)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const getNestedCommandLabel = (command: Command): string => {
    switch (command.type) {
      case 'move':
        return `Move ${command.steps} steps`;
      case 'turn':
        return `Turn ${command.angle > 0 ? 'right' : 'left'} ${Math.abs(command.angle)}°`;
      case 'goto':
        return `Go to (${command.x}, ${command.y})`;
      case 'repeat':
        return `Repeat ${command.count} times`;
      default:
        return 'Unknown command';
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto">
        {commands.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="text-4xl mb-2">🎯</div>
              <div className="text-lg font-medium">No commands yet</div>
              <div className="text-sm text-gray-400">
                Click blocks from the palette to start building your program
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {commands.map((command, index) => getCommandDisplay(command, index))}
          </div>
        )}
      </div>

      {commands.length > 0 && (
        <div className="border-t pt-2 mt-2">
          <div className="text-xs text-gray-600 text-center">
            {commands.length} command{commands.length !== 1 ? 's' : ''} in script
          </div>
        </div>
      )}
    </div>
  );
};

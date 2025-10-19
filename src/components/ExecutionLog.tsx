import React from 'react';

interface ExecutionLogProps {
    logs: string[];
}

export const ExecutionLog: React.FC<ExecutionLogProps> = ({ logs }) => {
    return (
        <div className="flex-1 p-3 border-t">
            <h4 className="font-medium mb-2">Execution Log</h4>
            <div className="bg-white rounded p-2 h-32 overflow-y-auto text-sm">
                {logs.length === 0 ? (
                    <p className="text-gray-500">No execution yet</p>
                ) : (
                    logs.map((log, index) => (
                        <div key={index} className="mb-1 text-gray-700">
                            {log}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
import React, { useRef, useState } from 'react';
import { PlacedPart } from '../types';
import { COMPONENT_LIBRARY } from '../constants';
import * as Icons from 'lucide-react';

interface CanvasProps {
  parts: PlacedPart[];
  onDropPart: (partId: string, x: number, y: number) => void;
  onSelectPart: (instanceId: string | null) => void;
  selectedPartId: string | null;
  onRemovePart: (instanceId: string) => void;
  onMovePart: (instanceId: string, x: number, y: number) => void;
}

const GRID_SIZE = 20;

export const Canvas: React.FC<CanvasProps> = ({ 
  parts, 
  onDropPart, 
  onSelectPart, 
  selectedPartId,
  onRemovePart,
  onMovePart
}) => {
  const dropRef = useRef<HTMLDivElement>(null);
  const [draggedPartId, setDraggedPartId] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!dropRef.current) return;

    const rect = dropRef.current.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) / GRID_SIZE) * GRID_SIZE;
    const y = Math.round((e.clientY - rect.top) / GRID_SIZE) * GRID_SIZE;

    // Check if dropping a new part from sidebar or moving an existing one
    const existingPartId = e.dataTransfer.getData("application/x-part-instance-id");
    
    if (existingPartId) {
       onMovePart(existingPartId, x, y);
    } else {
       const partDefId = e.dataTransfer.getData("application/x-part-def-id");
       if (partDefId) {
         onDropPart(partDefId, x, y);
       }
    }
  };

  // Render a specific part
  const renderPart = (part: PlacedPart) => {
    const def = COMPONENT_LIBRARY.find(p => p.id === part.defId);
    if (!def) return null;

    // specific icon for the part
    const IconComponent = (Icons as any)[def.icon] || Icons.Box;
    const isSelected = selectedPartId === part.instanceId;

    return (
      <div
        key={part.instanceId}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("application/x-part-instance-id", part.instanceId);
          onSelectPart(part.instanceId);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart(part.instanceId);
        }}
        style={{
          left: part.x,
          top: part.y,
          width: 60,
          height: 60,
        }}
        className={`absolute flex flex-col items-center justify-center p-2 rounded-lg cursor-grab active:cursor-grabbing transition-all border-2
          ${isSelected 
            ? 'bg-blue-600/30 border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)] z-10' 
            : 'bg-slate-800/80 border-slate-600 hover:border-slate-500 z-0'
          }`}
      >
        <IconComponent className={`w-8 h-8 ${isSelected ? 'text-blue-200' : 'text-slate-300'}`} />
        <span className="text-[10px] text-center mt-1 text-slate-300 truncate w-full pointer-events-none">
          {def.name.split(' ')[0]}
        </span>
        
        {isSelected && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onRemovePart(part.instanceId);
            }}
            className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-md transition-colors"
          >
            <Icons.X size={12} />
          </button>
        )}
      </div>
    );
  };

  // Draw simple wires between controllers and actuators/sensors for visual flair
  const renderWires = () => {
    const controller = parts.find(p => {
        const def = COMPONENT_LIBRARY.find(d => d.id === p.defId);
        return def?.category === 'Controller';
    });

    if (!controller) return null;

    return (
        <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
            {parts.map(part => {
                if (part.instanceId === controller.instanceId) return null;
                // Simple logic: connect everything to the first controller found
                return (
                    <line 
                        key={`wire-${part.instanceId}`}
                        x1={controller.x + 30}
                        y1={controller.y + 30}
                        x2={part.x + 30}
                        y2={part.y + 30}
                        stroke="#64748b"
                        strokeWidth="2"
                        strokeDasharray="5,5"
                        className="opacity-50"
                    />
                );
            })}
        </svg>
    );
  }

  return (
    <div 
      ref={dropRef}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => onSelectPart(null)}
      className="flex-1 relative overflow-hidden bg-[#0f172a] grid-bg select-none"
    >
      <div className="absolute top-4 right-4 bg-slate-900/80 border border-slate-700 text-slate-400 text-xs px-3 py-1 rounded backdrop-blur">
        Canvas: 100% • Snap: {GRID_SIZE}px
      </div>
      
      {/* Visual center marker */}
      <div className="absolute top-1/2 left-1/2 w-4 h-4 -ml-2 -mt-2 border border-slate-700/50 rounded-full flex items-center justify-center pointer-events-none">
        <div className="w-1 h-1 bg-slate-700/50 rounded-full"></div>
      </div>

      {renderWires()}
      {parts.map(renderPart)}
      
      {parts.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
           <div className="text-center text-slate-600">
             <Icons.Cpu className="w-16 h-16 mx-auto mb-4 opacity-20" />
             <p className="text-xl font-light">Drag components here to start building</p>
           </div>
        </div>
      )}
    </div>
  );
};

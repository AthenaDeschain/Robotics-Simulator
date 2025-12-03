import React, { useMemo, useState } from 'react';
import { COMPONENT_LIBRARY } from '../constants';
import { ComponentCategory } from '../types';
import * as Icons from 'lucide-react';

export const Sidebar: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | 'All'>('All');

  const filteredParts = useMemo(() => {
    if (selectedCategory === 'All') return COMPONENT_LIBRARY;
    return COMPONENT_LIBRARY.filter(p => p.category === selectedCategory);
  }, [selectedCategory]);

  const handleDragStart = (e: React.DragEvent, partId: string) => {
    e.dataTransfer.setData("application/x-part-def-id", partId);
    e.dataTransfer.effectAllowed = "copy";
  };

  return (
    <div className="w-80 bg-slate-900 border-r border-slate-700 flex flex-col h-full z-20">
      <div className="p-4 border-b border-slate-700 bg-slate-900 sticky top-0">
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <Icons.Bot className="text-blue-500" />
          RoboArchitect
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-mono">Build . Simulate . Code</p>
      </div>

      {/* Category Tabs */}
      <div className="flex overflow-x-auto p-2 gap-1 scrollbar-hide border-b border-slate-800">
        {['All', ...Object.values(ComponentCategory)].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat as any)}
            className={`px-3 py-1.5 text-xs whitespace-nowrap rounded-md transition-colors ${
              selectedCategory === cat 
              ? 'bg-blue-600 text-white' 
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {filteredParts.map(part => {
          const Icon = (Icons as any)[part.icon] || Icons.Box;
          
          return (
            <div
              key={part.id}
              draggable
              onDragStart={(e) => handleDragStart(e, part.id)}
              className="bg-slate-800 border border-slate-700 rounded-lg p-3 cursor-grab active:cursor-grabbing hover:border-blue-500/50 hover:bg-slate-750 transition-all group relative"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-slate-900 rounded-md flex items-center justify-center flex-shrink-0 group-hover:bg-blue-900/20 transition-colors">
                  <Icon className="text-slate-400 group-hover:text-blue-400" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-slate-200 truncate">{part.name}</h3>
                  <p className="text-xs text-slate-500 truncate mb-1">{part.description}</p>
                  <div className="flex gap-2 text-[10px] text-slate-400 font-mono">
                     <span className="flex items-center gap-1"><Icons.Weight size={10}/> {part.weight}g</span>
                     <span className="flex items-center gap-1"><Icons.Zap size={10}/> {Math.abs(part.powerConsumption || 0)}mA</span>
                  </div>
                </div>
              </div>
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <Icons.GripVertical size={16} className="text-slate-600" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

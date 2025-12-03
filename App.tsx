import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Canvas } from './components/Canvas';
import { SimulationPanel } from './components/SimulationPanel';
import { PlacedPart } from './types';
import { COMPONENT_LIBRARY } from './constants';
import * as Icons from 'lucide-react';

const App: React.FC = () => {
  const [parts, setParts] = useState<PlacedPart[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);

  const handleDropPart = useCallback((defId: string, x: number, y: number) => {
    const def = COMPONENT_LIBRARY.find(d => d.id === defId);
    if (!def) return;

    const newPart: PlacedPart = {
      instanceId: `${defId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      defId: defId,
      x,
      y,
      customProps: { ...def.defaultProps }
    };

    setParts(prev => [...prev, newPart]);
    setSelectedPartId(newPart.instanceId);
  }, []);

  const handleMovePart = useCallback((instanceId: string, x: number, y: number) => {
    setParts(prev => prev.map(p => 
      p.instanceId === instanceId ? { ...p, x, y } : p
    ));
  }, []);

  const handleRemovePart = useCallback((instanceId: string) => {
    setParts(prev => prev.filter(p => p.instanceId !== instanceId));
    if (selectedPartId === instanceId) setSelectedPartId(null);
  }, [selectedPartId]);

  const handleSelectPart = useCallback((instanceId: string | null) => {
    setSelectedPartId(instanceId);
  }, []);

  const selectedPart = parts.find(p => p.instanceId === selectedPartId);
  const selectedPartDef = selectedPart ? COMPONENT_LIBRARY.find(d => d.id === selectedPart.defId) : null;

  const handlePropChange = (key: string, value: string) => {
     if (!selectedPartId) return;
     setParts(prev => prev.map(p => {
       if (p.instanceId === selectedPartId) {
         return { ...p, customProps: { ...p.customProps, [key]: value } };
       }
       return p;
     }));
  };

  return (
    <div className="flex h-screen w-full bg-[#0f172a] overflow-hidden text-slate-200 font-sans">
      <Sidebar />
      
      <div className="flex-1 flex flex-col relative">
        <Canvas 
          parts={parts}
          onDropPart={handleDropPart}
          onSelectPart={handleSelectPart}
          selectedPartId={selectedPartId}
          onRemovePart={handleRemovePart}
          onMovePart={handleMovePart}
        />
        
        {/* Quick Properties Bar Overlay */}
        {selectedPart && selectedPartDef && (
          <div className="absolute bottom-6 left-6 right-6 bg-slate-900/90 border border-slate-700 backdrop-blur-md p-4 rounded-xl shadow-2xl animate-slide-up flex gap-6 items-center z-10">
            <div className="flex items-center gap-3 border-r border-slate-700 pr-6">
               <div className="p-2 bg-blue-600/20 rounded-lg">
                  <Icons.Settings className="text-blue-400" size={20}/>
               </div>
               <div>
                 <h3 className="font-bold text-sm text-white">{selectedPartDef.name}</h3>
                 <p className="text-xs text-slate-400 font-mono">{selectedPart.instanceId.split('-')[0]}</p>
               </div>
            </div>
            
            <div className="flex-1 flex gap-4 overflow-x-auto scrollbar-hide">
              {Object.entries(selectedPart.customProps).map(([key, val]) => (
                <div key={key} className="flex flex-col gap-1 min-w-[100px]">
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">{key}</label>
                  <input 
                    type="text" 
                    value={val}
                    onChange={(e) => handlePropChange(key, e.target.value)}
                    className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:border-blue-500 focus:outline-none font-mono"
                  />
                </div>
              ))}
            </div>

            <button 
              onClick={() => handleRemovePart(selectedPart.instanceId)}
              className="p-2 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded transition-colors"
              title="Delete Component"
            >
              <Icons.Trash2 size={18} />
            </button>
          </div>
        )}
      </div>

      <SimulationPanel parts={parts} />
    </div>
  );
};

export default App;

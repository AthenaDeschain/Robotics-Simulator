import React, { useState } from 'react';
import { PlacedPart, SimulationResult, ChatMessage } from '../types';
import { analyzeRobotDesign, generateControlCode, chatWithAssistant } from '../services/geminiService';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import * as Icons from 'lucide-react';
import { COMPONENT_LIBRARY } from '../constants';

interface SimulationPanelProps {
  parts: PlacedPart[];
}

export const SimulationPanel: React.FC<SimulationPanelProps> = ({ parts }) => {
  const [activeTab, setActiveTab] = useState<'analysis' | 'code' | 'chat'>('analysis');
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [code, setCode] = useState<string>('');
  const [codeLang, setCodeLang] = useState<'arduino' | 'python'>('arduino');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');

  const calculateStats = () => {
    let totalWeight = 0;
    let totalCost = 0;
    let powerDraw = 0;
    let batteryCapacity = 0;

    parts.forEach(p => {
      const def = COMPONENT_LIBRARY.find(d => d.id === p.defId);
      if (def) {
        totalWeight += def.weight;
        totalCost += def.cost;
        if ((def.powerConsumption || 0) < 0) {
           batteryCapacity += Math.abs(def.powerConsumption || 0);
        } else {
           powerDraw += (def.powerConsumption || 0);
        }
      }
    });

    return { totalWeight, totalCost, powerDraw, batteryCapacity };
  };

  const stats = calculateStats();

  const handleAnalyze = async () => {
    if (parts.length === 0) return;
    setIsLoading(true);
    try {
      const result = await analyzeRobotDesign(parts);
      setSimulationResult({
        ...result,
        totalWeight: stats.totalWeight,
        totalCost: stats.totalCost
      });
    } catch (e) {
      console.error(e);
      alert("Analysis failed. Please check API Key.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateCode = async () => {
    setIsLoading(true);
    try {
      const generated = await generateControlCode(parts, codeLang);
      setCode(generated || '// No code returned');
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg: ChatMessage = { role: 'user', text: chatInput, timestamp: Date.now() };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    
    try {
      const response = await chatWithAssistant([...chatHistory, userMsg], parts, userMsg.text);
      setChatHistory(prev => [...prev, { role: 'model', text: response || '', timestamp: Date.now() }]);
    } catch (e) {
       console.error(e);
    }
  };

  // Chart Data Preparation
  const weightData = parts.map(p => {
      const def = COMPONENT_LIBRARY.find(d => d.id === p.defId);
      return { name: def?.name.split(' ')[0], value: def?.weight };
  }).filter(d => (d.value || 0) > 0);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  return (
    <div className="w-96 bg-slate-900 border-l border-slate-700 flex flex-col h-full overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-slate-700">
        <button 
          onClick={() => setActiveTab('analysis')}
          className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'analysis' ? 'text-blue-400 border-b-2 border-blue-500 bg-slate-800' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Icons.Activity size={16} /> Analysis
        </button>
        <button 
          onClick={() => setActiveTab('code')}
          className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'code' ? 'text-blue-400 border-b-2 border-blue-500 bg-slate-800' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Icons.Code size={16} /> Code
        </button>
        <button 
          onClick={() => setActiveTab('chat')}
          className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'chat' ? 'text-blue-400 border-b-2 border-blue-500 bg-slate-800' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Icons.MessageSquare size={16} /> Assistant
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {activeTab === 'analysis' && (
          <div className="space-y-6">
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <h2 className="text-slate-200 font-semibold mb-3 flex items-center justify-between">
                Stats Overview
                <span className="text-xs font-mono text-slate-500">REAL-TIME</span>
              </h2>
              <div className="grid grid-cols-2 gap-3 mb-4">
                 <div className="bg-slate-900 p-2 rounded border border-slate-700/50">
                    <p className="text-xs text-slate-500">Weight</p>
                    <p className="text-lg font-mono text-slate-200">{stats.totalWeight}g</p>
                 </div>
                 <div className="bg-slate-900 p-2 rounded border border-slate-700/50">
                    <p className="text-xs text-slate-500">Est. Cost</p>
                    <p className="text-lg font-mono text-emerald-400">${stats.totalCost.toFixed(2)}</p>
                 </div>
                 <div className="bg-slate-900 p-2 rounded border border-slate-700/50">
                    <p className="text-xs text-slate-500">Power Draw</p>
                    <p className="text-lg font-mono text-yellow-400">{stats.powerDraw}mA</p>
                 </div>
                 <div className="bg-slate-900 p-2 rounded border border-slate-700/50">
                    <p className="text-xs text-slate-500">Capacity</p>
                    <p className="text-lg font-mono text-blue-400">{stats.batteryCapacity}mAh</p>
                 </div>
              </div>

              {/* Mini Weight Distribution Chart */}
              {weightData.length > 0 && (
                <div className="h-40 w-full relative">
                   <p className="text-xs text-center text-slate-500 mb-1">Weight Distribution</p>
                   <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                       <Pie 
                         data={weightData} 
                         dataKey="value" 
                         nameKey="name" 
                         cx="50%" 
                         cy="50%" 
                         innerRadius={30} 
                         outerRadius={50} 
                         paddingAngle={5}
                       >
                         {weightData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                         ))}
                       </Pie>
                       <Tooltip 
                         contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', fontSize: '12px' }} 
                         itemStyle={{ color: '#cbd5e1' }}
                       />
                     </PieChart>
                   </ResponsiveContainer>
                </div>
              )}
            </div>

            <button 
              onClick={handleAnalyze} 
              disabled={isLoading || parts.length === 0}
              className={`w-full py-3 rounded-lg font-bold transition-all shadow-lg flex items-center justify-center gap-2
                ${isLoading 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/20'
                }`}
            >
              {isLoading ? <Icons.Loader2 className="animate-spin" /> : <Icons.Zap />}
              {isLoading ? 'Thinking...' : 'Run AI Analysis'}
            </button>

            {simulationResult && (
              <div className="animate-fade-in space-y-4">
                 <div className={`p-4 rounded-lg border ${simulationResult.viabilityScore > 70 ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-red-900/20 border-red-500/30'}`}>
                    <div className="flex justify-between items-center mb-2">
                       <span className="font-semibold text-slate-200">Viability Score</span>
                       <span className={`text-2xl font-bold ${simulationResult.viabilityScore > 70 ? 'text-emerald-400' : 'text-red-400'}`}>
                         {simulationResult.viabilityScore}/100
                       </span>
                    </div>
                    <p className="text-sm text-slate-400">{simulationResult.capabilitiesSummary}</p>
                 </div>

                 {simulationResult.issues.length > 0 && (
                   <div className="bg-amber-900/20 border border-amber-500/30 rounded-lg p-3">
                      <h3 className="text-amber-400 font-medium mb-2 flex items-center gap-2"><Icons.AlertTriangle size={14}/> Issues Detected</h3>
                      <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                        {simulationResult.issues.map((issue, i) => <li key={i}>{issue}</li>)}
                      </ul>
                   </div>
                 )}

                 {simulationResult.suggestions.length > 0 && (
                   <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3">
                      <h3 className="text-blue-400 font-medium mb-2 flex items-center gap-2"><Icons.Lightbulb size={14}/> Suggestions</h3>
                      <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                        {simulationResult.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                   </div>
                 )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'code' && (
          <div className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
               <div className="flex bg-slate-800 rounded p-1">
                 <button onClick={() => setCodeLang('arduino')} className={`px-3 py-1 text-xs rounded ${codeLang === 'arduino' ? 'bg-slate-600 text-white' : 'text-slate-400'}`}>Arduino</button>
                 <button onClick={() => setCodeLang('python')} className={`px-3 py-1 text-xs rounded ${codeLang === 'python' ? 'bg-slate-600 text-white' : 'text-slate-400'}`}>Python</button>
               </div>
               <button 
                 onClick={handleGenerateCode}
                 disabled={isLoading}
                 className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded flex items-center gap-1"
               >
                 {isLoading ? <Icons.Loader2 size={12} className="animate-spin" /> : <Icons.Play size={12} />}
                 Generate
               </button>
            </div>
            <div className="flex-1 relative">
              <textarea
                readOnly
                value={code || '// Click Generate to create firmware based on your design.'}
                className="w-full h-full bg-slate-950 text-slate-300 font-mono text-xs p-3 rounded-lg border border-slate-700 focus:outline-none resize-none"
                style={{ lineHeight: '1.5' }}
              />
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="h-full flex flex-col">
             <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
                {chatHistory.length === 0 && (
                  <div className="text-center text-slate-500 text-sm mt-10">
                    <Icons.Bot className="mx-auto w-8 h-8 mb-2 opacity-50"/>
                    Ask me anything about your robot design!
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-lg p-3 text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
             </div>
             <div className="flex gap-2">
               <input 
                 type="text" 
                 value={chatInput}
                 onChange={(e) => setChatInput(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                 placeholder="Type a message..."
                 className="flex-1 bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
               />
               <button 
                 onClick={handleSendMessage}
                 className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-lg"
               >
                 <Icons.Send size={16} />
               </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

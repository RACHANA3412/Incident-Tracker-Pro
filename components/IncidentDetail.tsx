
import React, { useState, useEffect } from 'react';
import { Incident, Severity, Status } from '../types';
import { incidentService } from '../services/incidentService';
import { X, Save, Clock, User, Server, AlertTriangle, Sparkles, Loader2, ExternalLink, Copy, Check } from 'lucide-react';
import { Badge } from './ui/Badge';
import { GoogleGenAI } from '@google/genai';

interface IncidentDetailProps {
  incidentId: string;
  onClose: () => void;
  onUpdate: () => void;
}

export const IncidentDetail: React.FC<IncidentDetailProps> = ({ incidentId, onClose, onUpdate }) => {
  const [incident, setIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState<Partial<Incident>>({});
  
  // AI State
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [sources, setSources] = useState<{ title?: string; uri?: string }[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchIncident = async () => {
      setLoading(true);
      const data = await incidentService.getIncidentById(incidentId);
      setIncident(data);
      if (data) {
        setEditData({
          status: data.status,
          severity: data.severity,
          owner: data.owner,
          summary: data.summary,
        });
      }
      setLoading(false);
    };
    fetchIncident();
  }, [incidentId]);

  const handleSuggestFix = async () => {
    if (!incident) return;
    setAiLoading(true);
    setAiSuggestion(null);
    setSources([]);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `As an expert SRE, search for common issues and suggest 3 actionable remediation steps for: 
                  Service: ${incident.service}
                  Incident: ${incident.title}
                  Current Severity: ${incident.severity}`,
        config: {
          systemInstruction: "You are a senior site reliability engineer. Provide technical, concise advice. Use Google Search to find current best practices.",
          tools: [{ googleSearch: {} }],
          temperature: 0.4,
        }
      });

      setAiSuggestion(response.text || "Unable to generate suggestion.");
      
      // Extract grounding sources
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        const links = chunks
          .map((chunk: any) => chunk.web)
          .filter((web: any) => web && web.uri);
        setSources(links);
      }
    } catch (error) {
      console.error("AI Generation failed:", error);
      setAiSuggestion("Error: Failed to reach the AI engine. Check your API key or network.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleCopy = () => {
    if (!aiSuggestion) return;
    navigator.clipboard.writeText(aiSuggestion);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    if (!incident) return;
    setSaving(true);
    await incidentService.updateIncident(incident.id, editData);
    setSaving(false);
    onUpdate();
    onClose();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded-xl shadow-2xl animate-pulse w-full max-w-2xl">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!incident) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[95vh]">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{incident.title}</h2>
            <p className="text-sm text-gray-500">{incident.id}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
          {/* AI Insight Block with Search Grounding */}
          <div className={`rounded-xl border p-5 transition-all duration-500 ${aiSuggestion ? 'bg-indigo-50/50 border-indigo-200 ring-1 ring-indigo-100' : 'bg-gray-50 border-gray-100'}`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2 text-indigo-700 font-bold text-sm tracking-wide uppercase">
                <Sparkles className="w-4 h-4" />
                <span>Gemini Intelligence</span>
              </div>
              <div className="flex items-center space-x-2">
                {aiSuggestion && (
                  <button 
                    onClick={handleCopy}
                    className="p-1.5 text-gray-400 hover:text-indigo-600 transition-colors"
                    title="Copy steps"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                )}
                {!aiSuggestion && !aiLoading && (
                  <button 
                    onClick={handleSuggestFix}
                    className="text-xs bg-indigo-600 text-white px-4 py-1.5 rounded-full hover:bg-indigo-700 shadow-sm transition-all font-semibold"
                  >
                    Generate Smart Fix
                  </button>
                )}
              </div>
            </div>
            
            {aiLoading ? (
              <div className="flex flex-col items-center py-6 space-y-3">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                <span className="text-sm font-medium text-gray-500">Searching web for technical documentation...</span>
              </div>
            ) : aiSuggestion ? (
              <div className="space-y-4">
                <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-line bg-white p-4 rounded-lg border border-indigo-100 shadow-sm">
                  {aiSuggestion}
                </div>
                
                {sources.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Verified Documentation Sources</p>
                    <div className="flex flex-wrap gap-2">
                      {sources.map((source, idx) => (
                        <a 
                          key={idx} 
                          href={source.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-2 py-1 bg-white border border-indigo-100 text-indigo-600 text-[11px] rounded hover:bg-indigo-50 transition-colors shadow-xs"
                        >
                          <span className="truncate max-w-[150px]">{source.title || 'Source'}</span>
                          <ExternalLink className="w-3 h-3 ml-1 flex-shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic text-center py-2 font-medium">Click "Generate Smart Fix" to get real-time troubleshooting steps from the web.</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 p-3 bg-gray-50 rounded-lg border border-gray-100">
              <label className="text-xs font-bold text-gray-400 uppercase flex items-center">
                <Server className="w-3 h-3 mr-1" /> Service
              </label>
              <p className="text-sm font-bold text-gray-900">{incident.service}</p>
            </div>
            <div className="space-y-1 p-3 bg-gray-50 rounded-lg border border-gray-100">
              <label className="text-xs font-bold text-gray-400 uppercase flex items-center">
                <Clock className="w-3 h-3 mr-1" /> Occurred At
              </label>
              <p className="text-sm font-bold text-gray-900">
                {new Date(incident.createdAt).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase flex items-center">
                <AlertTriangle className="w-3 h-3 mr-1" /> Severity
              </label>
              <select
                value={editData.severity}
                onChange={(e) => setEditData({ ...editData, severity: e.target.value as Severity })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
              >
                {Object.values(Severity).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase">Status</label>
              <select
                value={editData.status}
                onChange={(e) => setEditData({ ...editData, status: e.target.value as Status })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
              >
                {Object.values(Status).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase flex items-center">
              <User className="w-3 h-3 mr-1" /> Assigned Owner
            </label>
            <input
              type="text"
              value={editData.owner || ''}
              onChange={(e) => setEditData({ ...editData, owner: e.target.value })}
              placeholder="e.g. engineering-ops"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
            />
          </div>

          <div className="space-y-2 pb-4">
            <label className="text-xs font-bold text-gray-500 uppercase">Analysis Summary</label>
            <textarea
              rows={5}
              value={editData.summary || ''}
              onChange={(e) => setEditData({ ...editData, summary: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
              placeholder="Record investigation findings and post-mortem notes here..."
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-white hover:shadow-sm transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-100 disabled:opacity-50 flex items-center transition-all shadow-md active:translate-y-px"
          >
            {saving ? 'Syncing...' : <><Save className="w-4 h-4 mr-2" /> Commit Changes</>}
          </button>
        </div>
      </div>
    </div>
  );
};

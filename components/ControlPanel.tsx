import React from 'react';
import { Settings, Check, Sparkles, Box, Camera } from 'lucide-react';
import { GenerationSettings, AVAILABLE_ANGLES } from '../types';

interface ControlPanelProps {
  settings: GenerationSettings;
  onSettingsChange: (newSettings: GenerationSettings) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  canGenerate: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  settings,
  onSettingsChange,
  onGenerate,
  isGenerating,
  canGenerate,
}) => {
  
  const toggleAngle = (angle: string) => {
    const currentAngles = settings.selectedAngles;
    const newAngles = currentAngles.includes(angle)
      ? currentAngles.filter(a => a !== angle)
      : [...currentAngles, angle];
    
    onSettingsChange({ ...settings, selectedAngles: newAngles });
  };

  const handleTextChange = (field: keyof GenerationSettings, value: string) => {
    onSettingsChange({ ...settings, [field]: value });
  };

  return (
    <div className="space-y-8">
      
      {/* Angles Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-zinc-100 font-medium">
          <Camera className="w-4 h-4 text-indigo-400" />
          <h3>Target Angles (Batch)</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-2 gap-2">
          {AVAILABLE_ANGLES.map((angle) => {
            const isSelected = settings.selectedAngles.includes(angle);
            return (
              <button
                key={angle}
                onClick={() => toggleAngle(angle)}
                className={`
                  relative px-3 py-2 text-sm text-left rounded-lg border transition-all duration-200
                  flex items-center justify-between group
                  ${isSelected 
                    ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200' 
                    : 'bg-zinc-800/50 border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300'}
                `}
              >
                <span className="truncate mr-2">{angle}</span>
                {isSelected && <Check className="w-3 h-3 text-indigo-400 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-zinc-500">Select multiple angles to generate a consistent batch.</p>
      </div>

      {/* Assets Section */}
      <div className="space-y-4 pt-4 border-t border-zinc-800">
        <div className="flex items-center gap-2 text-zinc-100 font-medium">
          <Box className="w-4 h-4 text-emerald-400" />
          <h3>Add Assets & Props</h3>
        </div>
        
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
              Props / Items
            </label>
            <textarea
              value={settings.propsDescription}
              onChange={(e) => handleTextChange('propsDescription', e.target.value)}
              placeholder="e.g., holding a glowing blue sword, wearing a futuristic backpack..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 min-h-[80px] resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
              Background Environment
            </label>
            <textarea
              value={settings.backgroundDescription}
              onChange={(e) => handleTextChange('backgroundDescription', e.target.value)}
              placeholder="e.g., a cyberbunk city street at night, neon lights..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 min-h-[80px] resize-none"
            />
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-4">
        <button
          onClick={onGenerate}
          disabled={!canGenerate || isGenerating}
          className={`
            w-full py-4 px-6 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-lg
            transition-all duration-300 transform
            ${!canGenerate || isGenerating
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-500/20 hover:scale-[1.02]'}
          `}
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing Batch...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate Variations
            </>
          )}
        </button>
        {!canGenerate && !isGenerating && (
          <p className="text-center text-xs text-red-400/80 mt-2">
            Please upload a reference image and select at least one angle.
          </p>
        )}
      </div>
    </div>
  );
};
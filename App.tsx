import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ControlPanel } from './components/ControlPanel';
import { Gallery } from './components/Gallery';
import { GeneratedImage, GenerationSettings } from './types';
import { generateCharacterVariation } from './services/gemini';
import { Layers, Github, Trash2 } from 'lucide-react';

const App: React.FC = () => {
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [settings, setSettings] = useState<GenerationSettings>({
    backgroundDescription: '',
    propsDescription: '',
    selectedAngles: []
  });
  
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);

  const handleGenerate = useCallback(async () => {
    if (!referenceImage || settings.selectedAngles.length === 0) return;

    setIsGenerating(true);

    // Create placeholder loading entries for each selected angle
    const newBatchIds = settings.selectedAngles.map(angle => ({
      id: Math.random().toString(36).substr(2, 9),
      angle,
      timestamp: Date.now()
    }));

    const loadingEntries: GeneratedImage[] = newBatchIds.map(({ id, angle, timestamp }) => ({
      id,
      url: '',
      angle,
      prompt: `Angle: ${angle}. Props: ${settings.propsDescription}. Bg: ${settings.backgroundDescription}`,
      status: 'loading',
      timestamp
    }));

    // Add to top of list
    setGeneratedImages(prev => [...loadingEntries, ...prev]);

    // Process each angle
    // We use Promise.allSettled to allow some to fail while others succeed
    // However, to prevent rate limits on free tier, we might want to sequence them or limit concurrency.
    // Given standard Gemini limits, parallel requests usually work fine for small batches (2-4).
    
    const promises = newBatchIds.map(async ({ id, angle }) => {
      try {
        const imageUrl = await generateCharacterVariation(
          referenceImage,
          angle,
          settings.backgroundDescription,
          settings.propsDescription
        );
        
        setGeneratedImages(prev => prev.map(img => 
          img.id === id 
            ? { ...img, url: imageUrl, status: 'success' } 
            : img
        ));
      } catch (error) {
        console.error(`Failed to generate ${angle}`, error);
        setGeneratedImages(prev => prev.map(img => 
          img.id === id 
            ? { ...img, status: 'error' } 
            : img
        ));
      }
    });

    await Promise.allSettled(promises);
    setIsGenerating(false);

  }, [referenceImage, settings]);

  const handleClearGallery = () => {
    if (window.confirm('Are you sure you want to clear all generated images?')) {
      setGeneratedImages([]);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-indigo-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600 rounded-lg">
               <Layers className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
              CharShift Studio
            </h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-zinc-400">
            <span className="hidden sm:inline">Powered by Gemini Nano Banana</span>
            <div className="w-px h-4 bg-zinc-800 hidden sm:block"></div>
            <a href="#" className="hover:text-white transition-colors"><Github className="w-5 h-5"/></a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar - Controls */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-6">
            <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5 shadow-inner">
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">1. Reference</h2>
              <ImageUploader 
                onImageSelect={setReferenceImage} 
                selectedImage={referenceImage} 
              />
            </section>

            <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5 shadow-inner sticky top-24">
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">2. Batch Settings</h2>
              <ControlPanel 
                settings={settings} 
                onSettingsChange={setSettings} 
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
                canGenerate={!!referenceImage && settings.selectedAngles.length > 0}
              />
            </section>
          </div>

          {/* Right Area - Gallery */}
          <div className="lg:col-span-8 xl:col-span-9">
             <div className="flex items-center justify-between mb-6">
               <h2 className="text-2xl font-bold">Generated Variations</h2>
               <div className="flex items-center gap-4">
                 <div className="text-sm text-zinc-500">
                   {generatedImages.length} results
                 </div>
                 {generatedImages.length > 0 && (
                   <button
                     onClick={handleClearGallery}
                     className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-lg transition-colors"
                   >
                     <Trash2 className="w-4 h-4" />
                     Clear All
                   </button>
                 )}
               </div>
             </div>
             
             <Gallery images={generatedImages} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
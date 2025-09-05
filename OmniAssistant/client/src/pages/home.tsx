import { useState } from "react";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { useTheme } from "@/components/ui/theme-provider";
import type { AIMode } from "@shared/schema";

export default function Home() {
  const [activeMode, setActiveMode] = useState<AIMode>('chat');
  const { theme, toggleTheme } = useTheme();

  const modes = [
    { key: 'chat' as AIMode, icon: 'fa-comments', title: 'Chat', description: 'Conversazione e domande generali' },
    { key: 'code' as AIMode, icon: 'fa-code', title: 'Codice', description: 'Assistenza programmazione' },
    { key: 'image' as AIMode, icon: 'fa-image', title: 'Immagini', description: 'Genera e modifica immagini' },
    { key: 'video' as AIMode, icon: 'fa-video', title: 'Video', description: 'Crea e modifica video' },
    { key: 'audio' as AIMode, icon: 'fa-microphone', title: 'Audio', description: 'Genera voce e musica' },
    { key: 'search' as AIMode, icon: 'fa-search', title: 'Ricerca', description: 'Ricerca web in tempo reale' },
  ];

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-80 bg-card border-r border-border flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-robot text-primary-foreground text-lg"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Super Assistant AI</h1>
              <p className="text-sm text-muted-foreground">Your Ultimate AI Companion</p>
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Modalità Scura</span>
            <button 
              onClick={toggleTheme}
              className="w-11 h-6 bg-muted rounded-full relative transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
              data-testid="button-theme-toggle"
            >
              <div 
                className={`w-5 h-5 bg-background rounded-full absolute top-0.5 transition-transform duration-200 shadow-sm ${
                  theme === 'dark' ? 'left-0.5' : 'left-5'
                }`}
              ></div>
            </button>
          </div>
        </div>

        {/* Mode Navigation */}
        <div className="flex-1 p-4">
          <div className="space-y-2">
            {modes.map((mode) => (
              <button
                key={mode.key}
                onClick={() => setActiveMode(mode.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors duration-200 hover:bg-accent hover:text-accent-foreground ${
                  activeMode === mode.key 
                    ? 'bg-primary text-primary-foreground' 
                    : ''
                }`}
                data-testid={`button-mode-${mode.key}`}
              >
                <i className={`fas ${mode.icon} text-lg`}></i>
                <div>
                  <div className="font-medium">{mode.title}</div>
                  <div className={`text-sm ${
                    activeMode === mode.key 
                      ? 'text-primary-foreground/80' 
                      : 'text-muted-foreground'
                  }`}>
                    {mode.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <div className="text-xs text-muted-foreground space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Super Assistant AI - Attivo</span>
            </div>
            
            <div className="space-y-1">
              <div className="font-medium text-foreground">Provider AI Connessi:</div>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div className="flex items-center gap-1">
                  <i className="fas fa-check text-green-500 w-3"></i>
                  <span>OpenAI GPT</span>
                </div>
                <div className="flex items-center gap-1">
                  <i className="fas fa-check text-green-500 w-3"></i>
                  <span>Groq Llama</span>
                </div>
                <div className="flex items-center gap-1">
                  <i className="fas fa-check text-green-500 w-3"></i>
                  <span>Google Gemini</span>
                </div>
                <div className="flex items-center gap-1">
                  <i className="fas fa-check text-green-500 w-3"></i>
                  <span>Stability AI</span>
                </div>
              </div>
            </div>
            
            <div className="pt-1 border-t border-border/50">
              <div>Status: 🚀 Pronto per tutto!</div>
              <div>Versione: 2.0 - Multi-Provider</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <ChatInterface mode={activeMode} />
    </div>
  );
}

import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageBubble } from "./MessageBubble";
import { LoadingOverlay } from "../ui/loading-overlay";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import type { AIMode, Message } from "@shared/schema";

interface ChatInterfaceProps {
  mode: AIMode;
  conversationId?: string;
}

export function ChatInterface({ mode, conversationId }: ChatInterfaceProps) {
  const [message, setMessage] = useState("");
  const [currentConversationId, setCurrentConversationId] = useState(conversationId);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch messages if we have a conversation ID
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['/api/conversations', currentConversationId, 'messages'],
    enabled: !!currentConversationId,
  });

  const sendMessageMutation = useMutation({
    mutationFn: api.sendMessage,
    onSuccess: (response) => {
      setCurrentConversationId(response.conversationId);
      queryClient.invalidateQueries({ 
        queryKey: ['/api/conversations', response.conversationId, 'messages'] 
      });
      setMessage("");
      toast({
        title: "Message sent",
        description: "AI is processing your request",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
      console.error("Send message error:", error);
    },
  });

  const handleSend = () => {
    if (!message.trim() || sendMessageMutation.isPending) return;

    sendMessageMutation.mutate({
      mode,
      message: message.trim(),
      conversationId: currentConversationId,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const autoResizeTextarea = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 128) + 'px';
    }
  };

  const insertPrompt = (type: string) => {
    const prompts = {
      code: "Scrivi una funzione Python che ",
      image: "Genera un'immagine di ",
      search: "Cerca informazioni su ",
    };
    setMessage(prompts[type as keyof typeof prompts] || "");
    textareaRef.current?.focus();
  };

  const clearChat = () => {
    setCurrentConversationId(undefined);
    setMessage("");
    queryClient.removeQueries({ 
      queryKey: ['/api/conversations', currentConversationId, 'messages'] 
    });
  };

  useEffect(() => {
    autoResizeTextarea();
  }, [message]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const modeConfig = {
    chat: { icon: 'fa-comments', title: 'Modalità Chat', description: 'Chiedimi qualsiasi cosa - AI multi-provider' },
    code: { icon: 'fa-code', title: 'Modalità Codice', description: 'Assistenza programmazione con Groq + OpenAI' },
    image: { icon: 'fa-image', title: 'Modalità Immagini', description: 'Genera immagini con Stability AI + HuggingFace' },
    video: { icon: 'fa-video', title: 'Modalità Video', description: 'Crea video con Google Veo (in sviluppo)' },
    audio: { icon: 'fa-microphone', title: 'Modalità Audio', description: 'Genera voce e musica con OpenAI TTS' },
    search: { icon: 'fa-search', title: 'Modalità Ricerca', description: 'Ricerca web intelligente e aggiornata' },
  };

  const config = modeConfig[mode];

  return (
    <>
      <LoadingOverlay 
        isVisible={sendMessageMutation.isPending} 
        message="Connecting to AI providers..."
        progress={65}
      />
      
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <i className={`fas ${config.icon} text-primary`}></i>
              <div>
                <h2 className="text-lg font-semibold">{config.title}</h2>
                <p className="text-sm text-muted-foreground">{config.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={clearChat}
                className="px-3 py-2 text-sm bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                data-testid="button-clear-chat"
              >
                <i className="fas fa-trash-alt mr-2"></i>
                Nuova Chat
              </button>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!currentConversationId || messages.length === 0 ? (
            /* Welcome Message */
            <div className="chat-message">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-robot text-primary-foreground text-sm"></i>
                </div>
                <div className="bg-card border border-border rounded-2xl rounded-tl-sm p-4 max-w-2xl">
                  <div className="text-sm text-muted-foreground mb-2">Super Assistant AI</div>
                  <div className="text-foreground">
                    <p className="mb-3">🚀 Ciao! Sono il tuo Super Assistant AI, potenziato con i migliori provider. Posso aiutarti con:</p>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <i className="fas fa-comments text-primary w-4"></i>
                        <span><strong>Chat intelligente</strong> - Groq, OpenAI, Gemini</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <i className="fas fa-code text-primary w-4"></i>
                        <span><strong>Programmazione</strong> - Codice rapido con Groq Llama</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <i className="fas fa-image text-primary w-4"></i>
                        <span><strong>Immagini HD</strong> - Stability AI + HuggingFace</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <i className="fas fa-video text-primary w-4"></i>
                        <span><strong>Video AI</strong> - Google Veo (in arrivo)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <i className="fas fa-microphone text-primary w-4"></i>
                        <span><strong>Audio & Voce</strong> - OpenAI Text-to-Speech</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <i className="fas fa-search text-primary w-4"></i>
                        <span><strong>Ricerca Web</strong> - Informazioni sempre aggiornate</span>
                      </li>
                    </ul>
                    <div className="mt-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
                      <p className="text-sm font-medium text-primary mb-1">🎯 Tutto gratis e senza limiti!</p>
                      <p className="text-xs text-muted-foreground">Seleziona una modalità dalla barra laterale o scrivimi direttamente!</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Conversation Messages */
            messages.map((msg: Message) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isUser={msg.role === 'user'}
              />
            ))
          )}

          {/* Typing Indicator */}
          {sendMessageMutation.isPending && (
            <div className="chat-message">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-robot text-primary-foreground text-sm"></i>
                </div>
                <div className="bg-card border border-border rounded-2xl rounded-tl-sm p-4">
                  <div className="flex items-center gap-2">
                    <div className="typing-indicator"></div>
                    <span className="text-sm text-muted-foreground">AI is thinking...</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-border p-6">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Quick Actions */}
              <div className="flex items-center gap-2 mb-3">
                <div className="text-xs text-muted-foreground ml-2">
                  <span>{config.title}</span> • 
                  <span className="text-green-500">🚀 Pronto</span>
                </div>
              </div>

              {/* Input Field */}
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Chiedimi qualsiasi cosa... o prova a cambiare modalità!"
                  className="w-full bg-input border border-border rounded-xl px-4 py-3 pr-12 text-foreground placeholder-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent min-h-[50px] max-h-32"
                  rows={1}
                  data-testid="input-message"
                />
                
                {/* Send Button */}
                <button
                  onClick={handleSend}
                  disabled={!message.trim() || sendMessageMutation.isPending}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed"
                  data-testid="button-send-message"
                >
                  <i className="fas fa-paper-plane text-sm"></i>
                </button>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2 mt-3">
                <button 
                  onClick={() => insertPrompt('code')}
                  className="px-3 py-1 text-xs bg-secondary text-secondary-foreground rounded-full hover:bg-secondary/80 transition-colors"
                  data-testid="button-quick-code"
                >
                  <i className="fas fa-code mr-1"></i>Scrivi codice
                </button>
                <button 
                  onClick={() => insertPrompt('image')}
                  className="px-3 py-1 text-xs bg-secondary text-secondary-foreground rounded-full hover:bg-secondary/80 transition-colors"
                  data-testid="button-quick-image"
                >
                  <i className="fas fa-image mr-1"></i>Genera immagine
                </button>
                <button 
                  onClick={() => insertPrompt('search')}
                  className="px-3 py-1 text-xs bg-secondary text-secondary-foreground rounded-full hover:bg-secondary/80 transition-colors"
                  data-testid="button-quick-search"
                >
                  <i className="fas fa-search mr-1"></i>Cerca nel web
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

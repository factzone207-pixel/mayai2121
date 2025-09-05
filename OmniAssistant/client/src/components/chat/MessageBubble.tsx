import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Message } from "@shared/schema";

interface MessageBubbleProps {
  message: Message;
  isUser: boolean;
}

export function MessageBubble({ message, isUser }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy text:", error);
    }
  };

  const renderContent = () => {
    const content = message.content;
    const metadata = message.metadata as any;

    // Handle image responses
    if (metadata?.type === 'image' && metadata?.imageUrl) {
      return (
        <div>
          <p className="mb-4">{content}</p>
          <div className="bg-muted rounded-lg p-2">
            <img 
              src={metadata.imageUrl} 
              alt={`Generated image: ${metadata.prompt}`}
              className="max-w-full h-auto rounded"
              data-testid="generated-image"
            />
          </div>
        </div>
      );
    }

    // Handle code responses
    if (content.includes('```')) {
      const parts = content.split('```');
      return (
        <div>
          {parts.map((part, index) => {
            if (index % 2 === 0) {
              return <p key={index} className="mb-2">{part}</p>;
            } else {
              const lines = part.split('\n');
              const language = lines[0] || 'text';
              const code = lines.slice(1).join('\n');
              
              return (
                <div key={index} className="bg-muted rounded-lg p-4 mb-4 relative">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground font-mono">{language}</span>
                    <button 
                      onClick={() => handleCopy(code)}
                      className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                      data-testid="button-copy-code"
                    >
                      <i className={`fas ${copied ? 'fa-check' : 'fa-copy'} mr-1`}></i>
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <pre className="text-sm font-mono text-foreground overflow-x-auto">
                    <code>{code}</code>
                  </pre>
                </div>
              );
            }
          })}
        </div>
      );
    }

    // Handle audio responses
    if (metadata?.type === 'audio' && metadata?.audioUrl) {
      return (
        <div>
          <p className="mb-4">{content}</p>
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <i className="fas fa-volume-up text-primary"></i>
              <span className="text-sm font-medium">Audio generato</span>
            </div>
            <audio controls className="w-full">
              <source src={metadata.audioUrl} type="audio/mpeg" />
              Il tuo browser non supporta l'elemento audio.
            </audio>
          </div>
        </div>
      );
    }

    // Handle citations for search results
    if (metadata?.citations && Array.isArray(metadata.citations)) {
      return (
        <div>
          <p className="mb-4">{content}</p>
          <div className="text-xs text-muted-foreground">
            <div className="font-medium mb-2">Fonti:</div>
            <ul className="space-y-1">
              {metadata.citations.map((citation: string, index: number) => (
                <li key={index}>
                  <a 
                    href={citation} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                    data-testid={`link-citation-${index}`}
                  >
                    {citation}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    return <div>{content}</div>;
  };

  return (
    <div className={cn("chat-message flex items-start gap-3", isUser ? "justify-end" : "")}>
      {!isUser && (
        <div className="w-8 h-8 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-robot text-primary-foreground text-sm"></i>
        </div>
      )}
      
      <div className={cn(
        "rounded-2xl p-4 max-w-3xl",
        isUser 
          ? "bg-primary text-primary-foreground rounded-tr-sm" 
          : "bg-card border border-border rounded-tl-sm"
      )}>
        <div className={cn("text-sm mb-1", isUser ? "opacity-80" : "text-muted-foreground")}>
          {isUser ? "You" : "Super Assistant AI"}
        </div>
        <div className={isUser ? "text-primary-foreground" : "text-foreground"}>
          {renderContent()}
          {/* AI Provider Badge */}
          {!isUser && message.metadata && (
            <div className="mt-3 pt-2 border-t border-border/50">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <i className="fas fa-robot"></i>
                <span>
                  Powered by {message.metadata.provider || 'AI'}
                  {message.metadata.model && ` (${message.metadata.model})`}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {isUser && (
        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-user text-muted-foreground"></i>
        </div>
      )}
    </div>
  );
}

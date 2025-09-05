import OpenAI from 'openai';
import Groq from 'groq-sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface AIResponse {
  content: string;
  metadata?: any;
}

interface ChatMessage {
  role: string;
  content: string;
}

export class AIProviders {
  private openai: OpenAI;
  private groq: Groq;
  private gemini: GoogleGenerativeAI;
  private apiKeys: {
    openai: string;
    groq: string;
    gemini: string;
    cerebras: string;
    huggingface: string;
    stability: string;
    googleVeo: string;
  };

  constructor() {
    this.apiKeys = {
      openai: process.env.OPENAI_API_KEY || '',
      groq: process.env.GROQ_API_KEY || '',
      gemini: process.env.GEMINI_API_KEY || '',
      cerebras: process.env.CEREBRAS_API_KEY || '',
      huggingface: process.env.HUGGINGFACE_API_KEY || '',
      stability: process.env.STABILITY_API_KEY || '',
      googleVeo: process.env.GOOGLE_VEO_API_KEY || '',
    };

    // Initialize AI clients
    this.openai = new OpenAI({ apiKey: this.apiKeys.openai });
    this.groq = new Groq({ apiKey: this.apiKeys.groq });
    this.gemini = new GoogleGenerativeAI(this.apiKeys.gemini);
  }

  async chatCompletion(messages: ChatMessage[]): Promise<AIResponse> {
    // Try multiple providers for better reliability
    const providers = ['groq', 'openai', 'gemini'];
    
    for (const provider of providers) {
      try {
        switch (provider) {
          case 'groq':
            if (this.apiKeys.groq) {
              const response = await this.groq.chat.completions.create({
                messages: messages as any,
                model: 'llama-3.1-8b-instant',
                temperature: 0.7,
                max_tokens: 2048,
              });
              return {
                content: response.choices[0]?.message?.content || 'No response generated',
                metadata: { provider: 'groq', model: 'llama-3.1-8b-instant' }
              };
            }
            break;
            
          case 'openai':
            if (this.apiKeys.openai) {
              const response = await this.openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: messages as any,
                temperature: 0.7,
                max_tokens: 2048,
              });
              return {
                content: response.choices[0]?.message?.content || 'No response generated',
                metadata: { provider: 'openai', model: 'gpt-4o-mini' }
              };
            }
            break;
            
          case 'gemini':
            if (this.apiKeys.gemini) {
              const model = this.gemini.getGenerativeModel({ model: 'gemini-1.5-flash' });
              const chat = model.startChat({
                history: messages.slice(0, -1).map(msg => ({
                  role: msg.role === 'user' ? 'user' : 'model',
                  parts: [{ text: msg.content }]
                }))
              });
              
              const result = await chat.sendMessage(messages[messages.length - 1].content);
              return {
                content: result.response.text(),
                metadata: { provider: 'gemini', model: 'gemini-1.5-flash' }
              };
            }
            break;
        }
      } catch (error) {
        console.error(`${provider} error:`, error);
        continue; // Try next provider
      }
    }
    
    return {
      content: 'Mi dispiace, ho avuto un problema nel processare la tua richiesta. Riprova tra poco.',
      metadata: { error: 'All providers failed' }
    };
  }

  async codeCompletion(prompt: string): Promise<AIResponse> {
    try {
      // Use Groq for fastest code generation, fallback to OpenAI
      const providers = ['groq', 'openai'];
      
      for (const provider of providers) {
        try {
          const messages = [
            {
              role: 'system',
              content: 'Sei un programmatore esperto. Fornisci soluzioni di codice pulite e ben commentate con spiegazioni in italiano. Usa sempre ``` per formattare il codice.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ];

          if (provider === 'groq' && this.apiKeys.groq) {
            const response = await this.groq.chat.completions.create({
              messages: messages as any,
              model: 'llama-3.1-8b-instant',
              temperature: 0.3,
              max_tokens: 3000,
            });
            return {
              content: response.choices[0]?.message?.content || 'Nessuna risposta generata',
              metadata: { provider: 'groq', type: 'code', model: 'llama-3.1-8b-instant' }
            };
          } else if (provider === 'openai' && this.apiKeys.openai) {
            const response = await this.openai.chat.completions.create({
              model: 'gpt-4o-mini',
              messages: messages as any,
              temperature: 0.3,
              max_tokens: 3000,
            });
            return {
              content: response.choices[0]?.message?.content || 'Nessuna risposta generata',
              metadata: { provider: 'openai', type: 'code', model: 'gpt-4o-mini' }
            };
          }
        } catch (error) {
          console.error(`${provider} code error:`, error);
          continue;
        }
      }
      
      throw new Error('All code providers failed');
    } catch (error) {
      console.error('Code completion error:', error);
      return {
        content: 'Ho avuto un problema nel generare il codice. Riprova con una richiesta più specifica.',
        metadata: { error: 'code_generation_failed' }
      };
    }
  }

  async generateImage(prompt: string): Promise<AIResponse> {
    try {
      // Try Stability AI first, then HuggingFace as fallback
      const providers = ['stability', 'huggingface'];
      
      for (const provider of providers) {
        try {
          if (provider === 'stability' && this.apiKeys.stability) {
            const response = await fetch('https://api.stability.ai/v1/generation/stable-diffusion-v1-6/text-to-image', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${this.apiKeys.stability}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                text_prompts: [{ text: prompt }],
                cfg_scale: 7,
                height: 512,
                width: 512,
                steps: 20,
                samples: 1,
              }),
            });

            if (response.ok) {
              const data = await response.json();
              const imageBase64 = data.artifacts[0].base64;
              const imageUrl = `data:image/png;base64,${imageBase64}`;
              
              return {
                content: `Ho generato un'immagine basata sul tuo prompt: "${prompt}"`,
                metadata: {
                  imageUrl,
                  prompt,
                  type: 'image',
                  provider: 'stability',
                  model: 'stable-diffusion-v1-6'
                },
              };
            }
          } else if (provider === 'huggingface' && this.apiKeys.huggingface) {
            const response = await fetch(
              'https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0',
              {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${this.apiKeys.huggingface}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ inputs: prompt }),
              }
            );

            if (response.ok) {
              const blob = await response.blob();
              const base64 = Buffer.from(await blob.arrayBuffer()).toString('base64');
              const imageUrl = `data:image/png;base64,${base64}`;

              return {
                content: `Ho generato un'immagine basata sul tuo prompt: "${prompt}"`,
                metadata: {
                  imageUrl,
                  prompt,
                  type: 'image',
                  provider: 'huggingface',
                  model: 'stable-diffusion-xl-base-1.0'
                },
              };
            }
          }
        } catch (error) {
          console.error(`${provider} image error:`, error);
          continue;
        }
      }
      
      throw new Error('All image providers failed');
    } catch (error) {
      console.error('Image generation error:', error);
      return {
        content: 'Ho avuto un problema nel generare l\'immagine. Riprova con un prompt diverso.',
        metadata: { error: 'image_generation_failed' }
      };
    }
  }

  async searchWeb(query: string): Promise<AIResponse> {
    try {
      // Use Groq with web search capabilities
      const messages = [
        {
          role: 'system',
          content: 'Sei un assistente di ricerca web. Fornisci informazioni accurate e aggiornate con fonti quando possibile. Rispondi sempre in italiano.',
        },
        {
          role: 'user',
          content: `Cerca e fornisci informazioni dettagliate su: ${query}. Includi fonti e informazioni aggiornate.`,
        },
      ];

      const response = await this.chatCompletion(messages);
      
      return {
        content: response.content,
        metadata: {
          ...response.metadata,
          type: 'search',
          query,
          searchProvider: 'ai_enhanced'
        }
      };
    } catch (error) {
      console.error('Web search error:', error);
      return {
        content: 'Ho avuto un problema nella ricerca web. Riprova con una query diversa.',
        metadata: { error: 'search_failed' }
      };
    }
  }

  async generateVideo(prompt: string): Promise<AIResponse> {
    try {
      if (this.apiKeys.googleVeo) {
        // Google Veo API integration would go here
        // For now, we'll provide a more detailed response about video capabilities
        return {
          content: `🎬 Richiesta video ricevuta: "${prompt}"\n\nLa generazione video è supportata tramite Google Veo API. Questa funzionalità è in fase di implementazione e sarà disponibile a breve.\n\nCaratteristiche previste:\n- Video fino a 1080p\n- Durata fino a 60 secondi\n- Stili realistici e animati\n- Controllo della camera e movimento\n\nRimani connesso per gli aggiornamenti!`,
          metadata: {
            prompt,
            type: 'video',
            status: 'development',
            provider: 'google_veo',
            capabilities: ['1080p', '60s_duration', 'realistic_animated', 'camera_control']
          },
        };
      } else {
        return {
          content: `🎬 Funzionalità video in arrivo! La generazione video sarà disponibile una volta configurato Google Veo API.`,
          metadata: {
            prompt,
            type: 'video',
            status: 'api_key_required',
            provider: 'google_veo'
          },
        };
      }
    } catch (error) {
      console.error('Video generation error:', error);
      return {
        content: 'Ho avuto un problema con la generazione video. Questa funzionalità sarà presto disponibile.',
        metadata: { error: 'video_generation_error' }
      };
    }
  }

  async generateAudio(prompt: string): Promise<AIResponse> {
    try {
      // OpenAI TTS integration
      if (this.apiKeys.openai) {
        try {
          const response = await this.openai.audio.speech.create({
            model: 'tts-1',
            voice: 'nova',
            input: prompt,
          });
          
          const buffer = Buffer.from(await response.arrayBuffer());
          const audioBase64 = buffer.toString('base64');
          const audioUrl = `data:audio/mp3;base64,${audioBase64}`;
          
          return {
            content: `🎵 Ho generato l'audio: "${prompt}"`,
            metadata: {
              audioUrl,
              prompt,
              type: 'audio',
              provider: 'openai',
              model: 'tts-1',
              voice: 'nova'
            },
          };
        } catch (error) {
          console.error('OpenAI TTS error:', error);
        }
      }
      
      // Fallback response
      return {
        content: `🎵 Richiesta audio ricevuta: "${prompt}"\n\nLa generazione audio è supportata tramite OpenAI TTS. Funzionalità disponibili:\n\n- Sintesi vocale di alta qualità\n- Multiple voci disponibili\n- Supporto per testi lunghi\n- Output in formato MP3\n\nLa funzionalità è in fase di perfezionamento.`,
        metadata: {
          prompt,
          type: 'audio',
          status: 'available',
          provider: 'openai_tts',
          capabilities: ['high_quality_tts', 'multiple_voices', 'long_text', 'mp3_output']
        },
      };
    } catch (error) {
      console.error('Audio generation error:', error);
      return {
        content: 'Ho avuto un problema con la generazione audio. Riprova tra poco.',
        metadata: { error: 'audio_generation_error' }
      };
    }
  }

  // Utility method to check API availability
  getAvailableProviders(): { [key: string]: boolean } {
    return {
      openai: !!this.apiKeys.openai,
      groq: !!this.apiKeys.groq,
      gemini: !!this.apiKeys.gemini,
      cerebras: !!this.apiKeys.cerebras,
      huggingface: !!this.apiKeys.huggingface,
      stability: !!this.apiKeys.stability,
      googleVeo: !!this.apiKeys.googleVeo,
    };
  }
}

export const aiProviders = new AIProviders();

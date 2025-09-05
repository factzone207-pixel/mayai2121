import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiProviders } from "./services/aiProviders";
import { aiRequestSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // AI Chat endpoint
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { mode, message, conversationId } = aiRequestSchema.parse(req.body);

      let conversation;
      if (conversationId) {
        conversation = await storage.getConversation(conversationId);
        if (!conversation) {
          return res.status(404).json({ message: "Conversation not found" });
        }
      } else {
        // Create new conversation
        conversation = await storage.createConversation({
          userId: null, // For now, not requiring user auth
          title: message.slice(0, 50) + (message.length > 50 ? "..." : ""),
          mode,
        });
      }

      // Save user message
      const userMessage = await storage.createMessage({
        conversationId: conversation.id,
        role: "user",
        content: message,
      });

      // Get conversation history for context
      const messages = await storage.getMessagesByConversation(conversation.id);
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      // Generate AI response based on mode
      let aiResponse;
      switch (mode) {
        case 'chat':
          aiResponse = await aiProviders.chatCompletion(conversationHistory);
          break;
        case 'code':
          aiResponse = await aiProviders.codeCompletion(message);
          break;
        case 'image':
          aiResponse = await aiProviders.generateImage(message);
          break;
        case 'video':
          aiResponse = await aiProviders.generateVideo(message);
          break;
        case 'audio':
          aiResponse = await aiProviders.generateAudio(message);
          break;
        case 'search':
          aiResponse = await aiProviders.searchWeb(message);
          break;
        default:
          throw new Error(`Unsupported mode: ${mode}`);
      }

      // Save AI response
      const assistantMessage = await storage.createMessage({
        conversationId: conversation.id,
        role: "assistant",
        content: aiResponse.content,
        metadata: aiResponse.metadata,
      });

      res.json({
        content: aiResponse.content,
        metadata: aiResponse.metadata,
        conversationId: conversation.id,
        messageId: assistantMessage.id,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      console.error("AI chat error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get conversation messages
  app.get("/api/conversations/:id/messages", async (req, res) => {
    try {
      const { id } = req.params;
      const conversation = await storage.getConversation(id);
      
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      const messages = await storage.getMessagesByConversation(id);
      res.json(messages);
    } catch (error) {
      console.error("Get messages error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get conversation details
  app.get("/api/conversations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const conversation = await storage.getConversation(id);
      
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      res.json(conversation);
    } catch (error) {
      console.error("Get conversation error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

import { useState, useEffect, useCallback } from 'react';
import type { Message } from '@/lib/types';

const genId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const CHAT_MESSAGES_KEY = 'chatMessages';
const CHAT_SESSION_ID_KEY = 'chatSessionId';

export function usePersistentChat(enabled: boolean) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>('');

  // Effect to load chat state from sessionStorage on mount
  useEffect(() => {
    if (!enabled) {
      // If persistence is disabled, ensure we have a session ID for the current session.
      setSessionId(genId());
      return;
    }
    
    try {
      const storedMessages = sessionStorage.getItem(CHAT_MESSAGES_KEY);
      const storedSessionId = sessionStorage.getItem(CHAT_SESSION_ID_KEY);

      if (storedMessages) {
        setMessages(JSON.parse(storedMessages));
      }

      if (storedSessionId) {
        setSessionId(storedSessionId);
      } else {
        const newSessionId = genId();
        setSessionId(newSessionId);
        sessionStorage.setItem(CHAT_SESSION_ID_KEY, newSessionId);
      }
    } catch (error) {
      console.error("Failed to access sessionStorage:", error);
      setSessionId(genId());
    }
  }, [enabled]);

  // Effect to save chat messages to sessionStorage when they change
  useEffect(() => {
    if (!enabled || messages.length === 0) return;
    try {
      sessionStorage.setItem(CHAT_MESSAGES_KEY, JSON.stringify(messages));
    } catch (error) {
      console.error("Failed to save messages to sessionStorage:", error);
    }
  }, [messages, enabled]);

  // Effect to save session ID to sessionStorage when it changes
  useEffect(() => {
    if (!enabled || !sessionId) return;
    try {
      sessionStorage.setItem(CHAT_SESSION_ID_KEY, sessionId);
    } catch (error) {
      console.error("Failed to save session ID to sessionStorage:", error);
    }
  }, [sessionId, enabled]);

  // Extended setMessages to handle clearing session storage if persistence is disabled
  const clearableSetMessages = useCallback((updater: React.SetStateAction<Message[]>) => {
    setMessages(prevMessages => {
        const newMessages = typeof updater === 'function' ? updater(prevMessages) : updater;
        if (!enabled && sessionStorage.getItem(CHAT_MESSAGES_KEY)) {
            sessionStorage.removeItem(CHAT_MESSAGES_KEY);
        }
        return newMessages;
    });
  }, [enabled]);

  const clearChat = useCallback(() => {
    setMessages([]);
    try {
        sessionStorage.removeItem(CHAT_MESSAGES_KEY);
    } catch (error) {
        console.error("Failed to clear chat from sessionStorage:", error);
    }
  }, []);

  return { messages, setMessages: clearableSetMessages, sessionId, clearChat };
}

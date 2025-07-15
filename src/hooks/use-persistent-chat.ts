import { useState, useEffect, useCallback } from 'react';
import type { Message } from '@/lib/types';

const genId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const CHAT_MESSAGES_KEY = 'chatMessages';
const CHAT_SESSION_ID_KEY = 'chatSessionId';

export function usePersistentChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>('');

  // Load chat from sessionStorage on initial mount
  useEffect(() => {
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
      console.error("Failed to access sessionStorage or parse chat data:", error);
      // Fallback to a new session if storage fails
      const newSessionId = genId();
      setSessionId(newSessionId);
    }
  }, []);

  // Save chat to sessionStorage whenever messages change
  useEffect(() => {
    try {
      if (messages.length > 0) {
        sessionStorage.setItem(CHAT_MESSAGES_KEY, JSON.stringify(messages));
      }
    } catch (error) {
      console.error("Failed to save chat messages to sessionStorage:", error);
    }
  }, [messages]);

  // Save sessionId to sessionStorage whenever it changes
  useEffect(() => {
    try {
        if (sessionId) {
            sessionStorage.setItem(CHAT_SESSION_ID_KEY, sessionId);
        }
    } catch (error) {
      console.error("Failed to save session ID to sessionStorage:", error);
    }
  }, [sessionId]);

  const clearChat = useCallback(() => {
    try {
      sessionStorage.removeItem(CHAT_MESSAGES_KEY);
      sessionStorage.removeItem(CHAT_SESSION_ID_KEY);
      setMessages([]);
      const newSessionId = genId();
      setSessionId(newSessionId);
      sessionStorage.setItem(CHAT_SESSION_ID_KEY, newSessionId);
    } catch (error) {
      console.error("Failed to clear chat from sessionStorage:", error);
    }
  }, []);

  return { messages, setMessages, sessionId, clearChat };
}

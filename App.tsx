import React, { useState, useEffect, useRef } from 'react';
import { Chat } from '@google/genai';
import { createChatSession } from './services/geminiService';
import { ChatMessage } from './types';
import ChatInput from './components/ChatInput';
import ChatMessageComponent from './components/ChatMessage';
import { getFriendlyErrorMessage } from './utils/errorHandler';

const App: React.FC = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const { chat: newChat, initialMessages } = createChatSession();
      setChat(newChat);
      setMessages(initialMessages);
    } catch (e) {
      const errorMessage = getFriendlyErrorMessage(e);
      setMessages([{
        role: 'model',
        text: `상담사 연결 중 문제가 발생했어요:\n${errorMessage}`,
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (userInput: string) => {
    if (!chat) {
        const errorMessage = getFriendlyErrorMessage(new Error("Chat session is not initialized."));
        setMessages(prev => [...prev, {role: 'model', text: errorMessage, isError: true}]);
        return;
    }

    const userMessage: ChatMessage = { role: 'user', text: userInput };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // FIX: The `sendMessage` method expects an object with a `message` property.
      const response = await chat.sendMessage({ message: userInput });
      const modelMessage: ChatMessage = { role: 'model', text: response.text };
      setMessages(prev => [...prev, modelMessage]);
    } catch (e) {
      console.error(e);
      const errorMessage = getFriendlyErrorMessage(e);
      setMessages(prev => [...prev, {role: 'model', text: errorMessage, isError: true}]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-indigo-900 font-sans">
      <header className="bg-gray-900/70 backdrop-blur-sm p-4 border-b border-gray-700 shadow-lg z-10">
        <h1 className="text-xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-indigo-400">
          AI 진로 상담사
        </h1>
        <p className="text-center text-xs text-gray-400 mt-1">마산창신고등학교 학생을 위한 AI 챗봇</p>
      </header>

      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <ChatMessageComponent key={index} message={msg} />
        ))}
        {isLoading && messages.length > 0 && (
          <div className="flex items-start gap-3 my-4 justify-start animate-fade-in">
             <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 2a6 6 0 00-6 6v3.586l-1.707 1.707A1 1 0 003 15h14a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                </svg>
            </div>
            <div className="max-w-xs md:max-w-md lg:max-w-2xl px-4 py-3 rounded-2xl shadow-md bg-gray-700 text-gray-200 rounded-bl-none flex items-center space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
            </div>
          </div>
        )}
      </main>

      <footer className="sticky bottom-0 left-0 right-0">
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </footer>
    </div>
  );
};

export default App;

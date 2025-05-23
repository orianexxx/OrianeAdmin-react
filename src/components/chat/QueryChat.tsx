import React, { useState, useRef, useEffect } from 'react';
import lottieData from '@/assets/lottie/ai.json';
import { ChatMessages } from './messages';
import { InputButton } from '@/components/shared/input-btn';
import { LottieAnimation } from '@/components/shared/lottie-animation';
import { TitlePage } from '@/components/shared/title-page';
import { genHash } from '@/utils';

export interface Message {
  id: string;
  author: 'user' | 'assistant';
  message: string;
  datetime: string | Date;
  type?: 'success' | 'error';
}

export const QueryChat: React.FC = () => {
  const [input, setInput] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  setTimeout(() => {
    setShowInput(true);
  }, 500);

  const placeholders = ['Query database'];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input) {
      const value = input;
      setInput('');
      setMessages((prevMessages) => [
        ...prevMessages,
        {
          id: genHash(22),
          message: value,
          author: 'user',
          datetime: new Date(),
        },
      ]);
      // const res = await callChatGPT(value);
      // if (res) {
      //   setMessages((prevMessages) => [
      //     ...prevMessages,
      //     {
      //       id: genHash(22),
      //       message: res,
      //       author: 'assistant',
      //       datetime: new Date(),
      //     },
      //   ]);
      // }
    }
  };

  return (
    <div className="h-[80vh] sm:h-full">
      <div className="pb-20">
        <TitlePage text="nav.chat" />
        <p className="text-neutral-500 dark:text-neutral-400">Welcome</p>
      </div>
      {messages.length ? <ChatMessages messages={messages} /> : <LottieAnimation key="loading" data={lottieData} className="mt-20" />}
      <div className="absolute bottom-10 w-44 sm:w-full -ml-2 sm:-ml-20">
        {showInput && (
          <InputButton
            placeholders={placeholders}
            onChange={handleChange}
            onSubmit={onSubmit}
            inputType="text"
            focus={true}
            arrowLeft={false}
            transparency={false}
            testId="aiChatInput"
          />
        )}
      </div>
      <div ref={messagesEndRef} className="pb-8" />
    </div>
  );
};
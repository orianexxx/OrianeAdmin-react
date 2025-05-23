import React from 'react';
import { ChatBubble } from '@/components/chat/bubble';
import type { Message } from './QueryChat';

export const ChatMessages: React.FC<{
  messages: Message[];
}> = ({ messages }) => {
  return (
    <div className="flex justify-center overflow-y-scroll">
      <div className="w-full sm:w-1/2 h-full pb-20">
        {messages.map((msg) => (
          <ChatBubble key={msg.id} msg={msg} />
        ))}
      </div>
    </div>
  );
};

export default ChatMessages;

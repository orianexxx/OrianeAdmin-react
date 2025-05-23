import React from 'react';
import type { Message } from './QueryChat';

export const ChatBubble: React.FC<{ msg: Message }> = ({ msg }) => {
  const timeString = typeof msg.datetime === 'string' ? msg.datetime : msg.datetime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const alignmentClass = msg.author === 'user' ? 'chat-end' : 'chat-start';
  const avatarSrc =
    msg.author === 'user' ? 'https://img.icons8.com/color/48/000000/user-male-circle.png' : 'https://img.icons8.com/color/48/000000/bot.png';
  const actorName = msg.author === 'user' ? 'You' : 'ORIANE AI';

  return (
    <div className={`chat ${alignmentClass}`}>
      <div className="chat-image avatar">
        <div className="w-10 rounded-full">
          <img alt={`${actorName} avatar`} src={avatarSrc} />
        </div>
      </div>
      <div className="chat-header py-2">
        {actorName}
        <time className="text-xs opacity-50 ml-2">{timeString}</time>
      </div>
      <div className="chat-bubble w-1/2">{msg.message}</div>
      {/* <div className="chat-footer opacity-50">Footer</div> */}
    </div>
  );
};

import React from 'react';
import { IconHeart, IconMessageCircle, IconShare, IconStar, IconStarFilled } from '@tabler/icons-react';

interface ActionButtonsProps {
  likes: number;
  isFavorite: boolean;
  onFavoriteToggle: () => void;
  onLike?: () => void;
  onComment?: () => void;
  onShare?: () => void;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ likes, isFavorite, onFavoriteToggle, onLike, onComment, onShare }) => {
  return (
    <div className="flex space-x-4 bg-black/50 p-2 rounded-full px-4">
      <button className="flex items-center space-x-2 text-white hover:text-gray-300" onClick={onFavoriteToggle}>
        {isFavorite ? <IconStarFilled size={20} /> : <IconStar size={20} />}
      </button>
      <button className="flex items-center space-x-2 text-white hover:text-gray-300" onClick={onLike}>
        <IconHeart size={20} />
        <span>{likes}</span>
      </button>
      <button className="flex items-center space-x-2 text-white hover:text-gray-300" onClick={onComment}>
        <IconMessageCircle size={20} />
      </button>
      <button className="flex items-center space-x-2 text-white hover:text-gray-300" onClick={onShare}>
        <IconShare size={20} />
      </button>
    </div>
  );
};

import React from 'react';
import { HeartIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

interface InterestButtonProps {
  isInterested: boolean;
  onToggle: () => void;
  variant?: 'button' | 'icon';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
}

const InterestButton: React.FC<InterestButtonProps> = ({
  isInterested,
  onToggle,
  variant = 'button',
  size = 'md',
  disabled = false,
  className = ''
}) => {
  console.log('InterestButton: Rendering with isInterested =', isInterested);
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const buttonSizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  if (variant === 'icon') {
    return (
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onToggle();
        }}
        disabled={disabled}
        className={`
          p-2 rounded-full transition-all duration-200
          ${isInterested 
            ? 'bg-red-100 text-red-600 hover:bg-red-200' 
            : 'bg-white/80 text-gray-600 hover:bg-white hover:text-red-600'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}
          backdrop-blur-sm shadow-sm ${className}
        `}
        title={isInterested ? 'Remover interesse' : 'Demonstrar interesse'}
      >
        {isInterested ? (
          <HeartSolidIcon className={sizeClasses[size]} />
        ) : (
          <HeartIcon className={sizeClasses[size]} />
        )}
      </button>
    );
  }

  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      className={`
        inline-flex items-center space-x-2 font-medium rounded-lg transition-all duration-200
        ${buttonSizeClasses[size]}
        ${isInterested
          ? 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-200'
          : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'}
        ${className}
      `}
    >
      {isInterested ? (
        <HeartSolidIcon className={sizeClasses[size]} />
      ) : (
        <HeartIcon className={sizeClasses[size]} />
      )}
      <span>
        {isInterested ? 'Interessado' : 'Tenho interesse'}
      </span>
    </button>
  );
};

export default InterestButton;


import { Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '../hooks/useAudio';

interface AudioButtonProps {
  text: string;
  slow?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AudioButton({ text, slow = false, size = 'md', className = '' }: AudioButtonProps) {
  const { speak, speakSlow, stop, isSpeaking, isSupported } = useAudio();

  if (!isSupported) return null;

  const sizeClasses = {
    sm: 'p-1.5 rounded-lg',
    md: 'p-2 rounded-xl',
    lg: 'p-3 rounded-xl',
  };
  const iconSizes = { sm: 14, md: 18, lg: 22 };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpeaking) {
      stop();
    } else {
      slow ? speakSlow(text) : speak(text);
    }
  };

  return (
    <button
      onClick={handleClick}
      title={slow ? 'Play slowly' : 'Play audio'}
      className={`
        inline-flex items-center justify-center transition-all duration-200
        ${sizeClasses[size]}
        ${isSpeaking
          ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 scale-110'
          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800/40 hover:scale-105'
        }
        ${className}
      `}
    >
      {isSpeaking
        ? <VolumeX size={iconSizes[size]} />
        : <Volume2 size={iconSizes[size]} />
      }
    </button>
  );
}

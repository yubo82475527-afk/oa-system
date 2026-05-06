interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-16 h-16 text-base',
};

export default function Avatar({ name, size = 'md', className = '' }: AvatarProps) {
  const initial = name.charAt(0) || '?';
  
  return (
    <div
      className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-medium shadow-md ${className}`}
    >
      {initial}
    </div>
  );
}

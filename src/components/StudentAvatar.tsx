import React, { useState } from 'react';
import { AVATAR_COLORS, AvatarColorKey } from '../types';

interface StudentAvatarProps {
  name: string;
  avatarColor: AvatarColorKey;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-7 h-7 rounded-lg text-xs',
  md: 'w-10 h-10 rounded-xl text-sm',
  lg: 'w-12 h-12 rounded-2xl text-base',
  xl: 'w-16 h-16 rounded-2xl text-xl',
};

export function StudentAvatar({
  name,
  avatarColor,
  size = 'md',
  className = '',
}: StudentAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const style = AVATAR_COLORS[avatarColor] || AVATAR_COLORS.coral;
  const initials = (name || '2C')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (imgFailed) {
    return (
      <div
        className={`${SIZE_MAP[size]} ${style.bg} ${style.text} flex items-center justify-center font-display font-bold shrink-0 select-none ${className}`}
      >
        {initials || '2C'}
      </div>
    );
  }

  return (
    <div
      className={`${SIZE_MAP[size]} overflow-hidden ring-2 ${style.ring} bg-slate-100 shrink-0 ${className}`}
    >
      <img
        src={style.image}
        alt={`Avatar de ${name || 'estudante'}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

import { useState } from 'react';
import Image from 'next/image';
import { isUsableImageUrl } from '@/lib/media';

type UserAvatarProps = {
  src?: string | null;
  name: string;
  /** Kích thước + viền, ví dụ "h-14 w-14 border-2 border-primary/30" */
  className?: string;
  /** Cỡ chữ cho chữ cái fallback, ví dụ "text-4xl" */
  textClassName?: string;
};

const getInitials = (name: string) => {
  const parts = (name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return '?';

  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : '';
  return (first + last).toUpperCase();
};

/**
 * Avatar có fallback chữ cái: dùng khi thiếu ảnh, URL rỗng (chỉ có domain)
 * hoặc ảnh bị lỗi tải (404) — tránh hiện alt text vỡ layout.
 */
export default function UserAvatar({ src, name, className = 'h-14 w-14', textClassName = 'text-base' }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);
  const usable = !failed && isUsableImageUrl(src);

  if (usable) {
    return (
      <div className={`relative overflow-hidden rounded-full bg-muted ${className}`}>
        <Image
          src={src as string}
          alt={name}
          fill
          sizes="(max-width: 768px) 96px, 160px"
          className="object-cover"
          unoptimized
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center rounded-full bg-primary/10 font-semibold text-primary ${className} ${textClassName}`}
    >
      {getInitials(name)}
    </div>
  );
}

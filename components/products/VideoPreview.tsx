import { useState } from 'react';
import { FiPlay } from 'react-icons/fi';

export type VideoPreviewProps = {
  kind: 'youtube' | 'drive';
  src: string;
  videoId?: string | null;
  ratio: 'video' | 'doc';
  title: string;
};

export default function VideoPreview({ kind, src, videoId, ratio, title }: VideoPreviewProps) {
  const [playing, setPlaying] = useState(false);
  const ratioClass = ratio === 'doc' ? 'aspect-[4/3]' : 'aspect-video';

  if (kind === 'youtube' && videoId && !playing) {
    return (
      <button
        type="button"
        onClick={() => setPlaying(true)}
        aria-label={`Play video: ${title}`}
        className={`mt-4 block w-full overflow-hidden rounded-lg border bg-muted ${ratioClass} group/video relative`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
          alt={`${title} video preview`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover/video:scale-[1.02]"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover/video:bg-black/40">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-black shadow-lg">
            <FiPlay className="h-6 w-6 translate-x-0.5" />
          </span>
        </span>
      </button>
    );
  }

  return (
    <div className={`mt-4 w-full overflow-hidden rounded-lg border bg-muted ${ratioClass}`}>
      <iframe
        src={playing ? `${src}${src.includes('?') ? '&' : '?'}autoplay=1` : src}
        title={`${title} preview`}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        className="h-full w-full"
      />
    </div>
  );
}

"use client";

import { useRef, useState } from "react";

export type FrenchVideo = {
  src: string;
  poster: string;
  title: string;
  words: string;
};

export function FrenchVideoReel({ videos }: { videos: FrenchVideo[] }) {
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const [playing, setPlaying] = useState<number | null>(null);

  const playOnly = (index: number) => {
    refs.current.forEach((video, videoIndex) => {
      if (video && videoIndex !== index) video.pause();
    });
    const video = refs.current[index];
    if (!video) return;
    void video.play();
  };

  return (
    <div className="video-reel">
      {videos.map((video, index) => (
        <figure className="video-card" key={video.src}>
          <div className="video-hit">
            <video
              ref={(node) => {
                refs.current[index] = node;
              }}
              src={video.src}
              poster={video.poster}
              playsInline
              preload="metadata"
              controls={playing === index}
              onEnded={() => setPlaying((current) => (current === index ? null : current))}
              onPause={() => setPlaying((current) => (current === index ? null : current))}
              onPlay={() => setPlaying(index)}
            />
            {playing === index ? null : (
              <button
                className="video-play"
                type="button"
                onClick={() => playOnly(index)}
                aria-label={`Play ${video.title}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M8 5.2v13.6L19.2 12 8 5.2z" />
                </svg>
              </button>
            )}
          </div>
          <figcaption>
            <strong>{video.title}</strong>
            <span>{video.words}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

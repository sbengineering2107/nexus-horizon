import type { PostVideo } from "@/lib/content/blog";

/** A guide's own short video. Nothing but the poster loads until the reader presses play. */
export function GuideVideo({ video }: { video: PostVideo }) {
  return (
    <figure data-testid="guide-video" className="mb-10 max-w-[24rem]">
      <video
        controls
        muted
        playsInline
        preload="none"
        poster={video.poster}
        width={video.width}
        height={video.height}
        aria-label={video.title}
        className="block h-auto w-full rounded-2xl border border-line bg-paper"
      >
        <source src={video.src} type="video/mp4" />
      </video>
      <figcaption className="t-meta mt-3 text-slate">
        Watch: the idea in {video.seconds} seconds (no sound).
        <details className="mt-1">
          <summary className="min-h-6 cursor-pointer text-teal underline underline-offset-[3px]">Read what the video shows</summary>
          <p className="mt-2">{video.description}</p>
        </details>
      </figcaption>
    </figure>
  );
}

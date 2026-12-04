import { useEffect, useRef, useState } from "react";
import { Heart, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useAppDispatch } from "../context/AppProvider.jsx";
import { endorseReel } from "../lib/api.js";

export function ReelCard({ reel }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Browsers reject unmuted autoplay: swallow and fall back to muted.
          videoRef.current?.play().catch(() => setMuted(true));
        } else {
          // Free the hardware decoder when the reel leaves the viewport.
          videoRef.current?.pause();
        }
      },
      { threshold: 0.75 },
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  function togglePlay() {
    const video = videoRef.current;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  async function endorse() {
    setPending(true);
    setStatus("");
    try {
      dispatch({ type: "REEL_UPDATED", payload: await endorseReel(reel._id) });
      setStatus("Endorsement recorded.");
    } catch (err) {
      setStatus(`Endorse failed: ${err.message}`);
    } finally {
      setPending(false);
    }
  }

  const ticker = `${reel.tag} • ${reel.stage} • fps ${reel.fps.toFixed(1)} • recoil ${reel.verticalRecoilDeg.toFixed(1)}° •`;

  return (
    <article
      ref={containerRef}
      className="reel-card"
      aria-label={reel.title}
      data-testid="reel"
    >
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <track
          kind="captions"
          srcLang="en"
          label="English"
          src={reel.captionsUrl ?? "/captions/handcam.vtt"}
        />
      </video>
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          <span>{ticker}</span>
          <span>{ticker}</span>
        </div>
      </div>
      <div className="reel-overlay">
        <h3>{reel.title}</h3>
        <div className="reel-actions">
          <button
            type="button"
            className="icon-btn"
            aria-pressed={isPlaying}
            aria-label="Toggle reel playback"
            onClick={togglePlay}
          >
            {isPlaying ? (
              <Pause aria-hidden="true" />
            ) : (
              <Play aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-pressed={!muted}
            aria-label="Toggle sound"
            onClick={() => setMuted((m) => !m)}
          >
            {muted ? (
              <VolumeX aria-hidden="true" />
            ) : (
              <Volume2 aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="endorse-btn"
            disabled={pending}
            onClick={endorse}
          >
            <Heart aria-hidden="true" /> Endorse ({reel.endorsements})
          </button>
        </div>
        <p role="status" className="reel-status">
          {status}
        </p>
      </div>
    </article>
  );
}

export function ReelsFeed({ reels }) {
  return (
    <section className="reels-viewport" aria-label="Evidence reels feed">
      {reels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} />
      ))}
    </section>
  );
}

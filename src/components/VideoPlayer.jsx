import { useRef } from "react";
import { Upload, Play, Pause, Maximize } from "lucide-react";

export default function VideoPlayer({
  videoURL,
  currentTime,
  subtitles,
  activeSubtitle,
  onTimeUpdate,
  onDuration,
  onVideoSelect,
  videoRef
}) {
  const fileInput = useRef(null);

  const play = () => {
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      videoRef.current.play();
    } else {
      videoRef.current.pause();
    }
  };

  const seek = seconds => {
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
    }
  };

  const toggleFullscreen = () => {
    videoRef.current?.parentElement?.requestFullscreen?.();
  };

  return (
    <section className="panel video-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">PREVIEW WINDOW</span>
          <h2>Video Preview</h2>
        </div>
        <span className="status-dot">LOCAL</span>
      </div>

      <div className="video-container">
        {videoURL ? (
          <>
            <video
              ref={videoRef}
              src={videoURL}
              onTimeUpdate={onTimeUpdate}
              onLoadedMetadata={e => onDuration(e.target.duration)}
            />

            <div className="subtitle-overlay">
              {activeSubtitle?.text}
            </div>
          </>
        ) : (
          <div className="upload-placeholder">
            <div className="upload-icon"><Upload size={30} /></div>
            <h3>No video loaded</h3>
            <p>Upload a video to start editing subtitles.</p>

            <button
              className="button primary"
              onClick={() => fileInput.current?.click()}
            >
              <Upload size={16} /> Upload video
            </button>

            <input
              ref={fileInput}
              hidden
              type="file"
              accept="video/*"
              onChange={onVideoSelect}
            />
          </div>
        )}
      </div>

      <div className="video-controls">
        <button className="icon-button" onClick={play} aria-label="Play or pause">
          <Play size={17} />
        </button>

        <span className="time-display">
          {formatClock(currentTime)}
        </span>

        <div className="video-progress">
          <div className="progress-fill" style={{
            width: `${Math.min(100, currentTime / (videoRef.current?.duration || 1) * 100)}%`
          }} />
        </div>

        <button className="icon-button" onClick={toggleFullscreen} aria-label="Fullscreen">
          <Maximize size={17} />
        </button>
      </div>
    </section>
  );
}

function formatClock(seconds) {
  const value = Math.max(0, Math.floor(seconds || 0));
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}

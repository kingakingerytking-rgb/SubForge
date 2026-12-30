import { formatTime } from "../utils/subtitles";

export default function Timeline({
  subtitles,
  duration,
  currentTime,
  onSeek,
  onSelect
}) {
  const total = duration || 60;

  return (
    <section className="panel timeline-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">EDITING WORKSPACE</span>
          <h2>Subtitle Timeline</h2>
        </div>
        <span className="time-display">{formatTime(currentTime)}</span>
      </div>

      <div className="timeline-ruler">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i}>{formatTime(total * i / 5)}</span>
        ))}
      </div>

      <div
        className="timeline-track"
        onClick={e => {
          const rect = e.currentTarget.getBoundingClientRect();
          const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          onSeek(percent * total);
        }}
      >
        {subtitles.map(subtitle => {
          const left = subtitle.start / total * 100;
          const width = Math.max(0.5, (subtitle.end - subtitle.start) / total * 100);

          return (
            <button
              key={subtitle.id}
              className="timeline-block"
              style={{
                left: `${left}%`,
                width: `${Math.min(width, 100 - left)}%`
              }}
              title={subtitle.text}
              onClick={e => {
                e.stopPropagation();
                onSelect(subtitle.id);
                onSeek(subtitle.start);
              }}
            />
          );
        })}

        <div
          className="playhead"
          style={{ left: `${Math.min(100, currentTime / total * 100)}%` }}
        />
      </div>

      <div className="timeline-footer">
        <span>{subtitles.length} subtitle blocks</span>
        <span>Drag-free timeline navigation</span>
      </div>
    </section>
  );
}

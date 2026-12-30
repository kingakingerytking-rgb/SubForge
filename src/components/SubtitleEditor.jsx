import { Plus, Trash2, Clock3 } from "lucide-react";
import { formatTime } from "../utils/subtitles";

export default function SubtitleEditor({
  subtitles,
  selectedId,
  onSelect,
  onUpdate,
  onDelete,
  onAdd,
  onSeek
}) {
  const selected = subtitles.find(s => s.id === selectedId);

  return (
    <section className="panel editor-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">SUBTITLE MANAGEMENT</span>
          <h2>Subtitle Editor</h2>
        </div>
        <span className="count-badge">{subtitles.length} lines</span>
      </div>

      <div className="subtitle-list">
        {subtitles.length === 0 ? (
          <div className="empty-state">
            <Clock3 size={30} />
            <p>No subtitles yet.</p>
            <button className="button secondary" onClick={onAdd}>
              Create your first subtitle
            </button>
          </div>
        ) : subtitles.map((subtitle, index) => (
          <div
            key={subtitle.id}
            className={`subtitle-item ${selectedId === subtitle.id ? "selected" : ""}`}
            onClick={() => {
              onSelect(subtitle.id);
              onSeek(subtitle.start);
            }}
          >
            <div className="subtitle-number">
              {String(index + 1).padStart(2, "0")}
            </div>

            <div className="subtitle-content">
              <div className="subtitle-time">
                {formatTime(subtitle.start)} → {formatTime(subtitle.end)}
              </div>
              <p>{subtitle.text || "Empty subtitle"}</p>
            </div>

            <button
              className="icon-button delete-button"
              aria-label="Delete subtitle"
              onClick={e => {
                e.stopPropagation();
                onDelete(subtitle.id);
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {selected && (
        <div className="edit-section">
          <div className="edit-heading">
            <h3>Edit subtitle</h3>
            <span>Selected line</span>
          </div>

          <label>Subtitle text</label>
          <textarea
            value={selected.text}
            onChange={e => onUpdate(selected.id, "text", e.target.value)}
            placeholder="Enter subtitle text..."
            rows={3}
          />

          <div className="time-inputs">
            <div>
              <label>Start time (seconds)</label>
              <input
                type="number"
                min="0"
                step="0.001"
                value={selected.start}
                onChange={e => onUpdate(selected.id, "start", Number(e.target.value))}
              />
            </div>

            <div>
              <label>End time (seconds)</label>
              <input
                type="number"
                min="0"
                step="0.001"
                value={selected.end}
                onChange={e => onUpdate(selected.id, "end", Number(e.target.value))}
              />
            </div>
          </div>
        </div>
      )}

      <button className="button add-full" onClick={onAdd}>
        <Plus size={17} /> Add new subtitle
      </button>
    </section>
  );
}

import { Download, Film, Github, Plus } from "lucide-react";

export default function Header({ onAdd, onExport, onImport }) {
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-icon"><Film size={22} /></div>
        <div>
          <h1>SubForge<span>.</span></h1>
          <small>SUBTITLE STUDIO</small>
        </div>
      </div>

      <div className="header-actions">
        <label className="button secondary">
          Import SRT
          <input
            type="file"
            accept=".srt"
            hidden
            onChange={onImport}
          />
        </label>

        <button className="button secondary" onClick={onAdd}>
          <Plus size={16} /> Add subtitle
        </button>

        <button className="button primary" onClick={onExport}>
          <Download size={16} /> Export SRT
        </button>

        <a
          className="github-link"
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
        >
          <Github size={20} />
        </a>
      </div>
    </header>
  );
}

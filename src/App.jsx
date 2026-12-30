import { useEffect, useRef, useState } from "react";
import { FileVideo, Subtitles } from "lucide-react";

import Header from "./components/Header";
import VideoPlayer from "./components/VideoPlayer";
import SubtitleEditor from "./components/SubtitleEditor";
import Timeline from "./components/Timeline";

import {
  parseSRT,
  exportSRT,
  exportVTT
} from "./utils/subtitles";

export default function App() {
  const videoRef = useRef(null);
  const videoURLRef = useRef(null);

  const [videoURL, setVideoURL] = useState("");
  const [subtitles, setSubtitles] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("subforge-subtitles") || "[]");
    } catch {
      return [];
    }
  });

  const [selectedId, setSelectedId] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const activeSubtitle = subtitles.find(
    s => currentTime >= s.start && currentTime <= s.end
  );

  useEffect(() => {
    localStorage.setItem("subforge-subtitles", JSON.stringify(subtitles));
  }, [subtitles]);

  useEffect(() => {
    return () => {
      if (videoURLRef.current) {
        URL.revokeObjectURL(videoURLRef.current);
      }
    };
  }, []);

  function selectVideo(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (videoURLRef.current) {
      URL.revokeObjectURL(videoURLRef.current);
    }

    const url = URL.createObjectURL(file);
    videoURLRef.current = url;
    setVideoURL(url);
    setCurrentTime(0);
    setDuration(0);
  }

  function addSubtitle() {
    const id = crypto.randomUUID();
    const start = Math.floor(currentTime * 10) / 10;

    const newSubtitle = {
      id,
      start,
      end: start + 3,
      text: ""
    };

    setSubtitles(previous =>
      [...previous, newSubtitle].sort((a, b) => a.start - b.start)
    );

    setSelectedId(id);
  }

  function updateSubtitle(id, field, value) {
    setSubtitles(previous =>
      previous.map(subtitle => {
        if (subtitle.id !== id) return subtitle;

        if (field === "start" || field === "end") {
          value = Math.max(0, Number(value) || 0);
        }

        return { ...subtitle, [field]: value };
      })
    );
  }

  function deleteSubtitle(id) {
    setSubtitles(previous => previous.filter(s => s.id !== id));

    if (selectedId === id) {
      setSelectedId(null);
    }
  }

  function seek(seconds) {
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
    }
    setCurrentTime(seconds);
  }

  function importSRT(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = parseSRT(reader.result);

        setSubtitles(parsed);
        setSelectedId(parsed[0]?.id || null);
      } catch (error) {
        alert("Unable to import subtitles: " + error.message);
      }
    };

    reader.onerror = () => alert("Could not read the subtitle file.");
    reader.readAsText(file);
    event.target.value = "";
  }

  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = filename;
    anchor.click();

    URL.revokeObjectURL(url);
  }

  function exportFile(format) {
    if (!subtitles.length) {
      alert("Add or import subtitles first.");
      return;
    }

    const sorted = [...subtitles].sort((a, b) => a.start - b.start);

    const content = format === "vtt"
      ? exportVTT(sorted)
      : exportSRT(sorted);

    downloadFile(
      content,
      format === "vtt" ? "subtitles.vtt" : "subtitles.srt",
      format === "vtt" ? "text/vtt" : "text/plain"
    );
  }

  return (
    <main className="app">
      <Header
        onAdd={addSubtitle}
        onExport={() => exportFile("srt")}
        onImport={importSRT}
      />

      <div className="workspace">
        <div className="welcome">
          <div>
            <span className="eyebrow">YOUR CREATIVE WORKSPACE</span>
            <h2>Make every word <span>count.</span></h2>
            <p>Edit, synchronize and export subtitles with SubForge.</p>
          </div>
          <div className="welcome-icon"><Subtitles size={36} /></div>
        </div>

        <div className="main-grid">
          <div className="left-column">
            <VideoPlayer
              videoURL={videoURL}
              currentTime={currentTime}
              activeSubtitle={activeSubtitle}
              onTimeUpdate={e => setCurrentTime(e.target.currentTime)}
              onDuration={setDuration}
              onVideoSelect={selectVideo}
              videoRef={videoRef}
            />

            <Timeline
              subtitles={subtitles}
              duration={duration}
              currentTime={currentTime}
              onSeek={seek}
              onSelect={setSelectedId}
            />
          </div>

          <SubtitleEditor
            subtitles={subtitles}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onUpdate={updateSubtitle}
            onDelete={deleteSubtitle}
            onAdd={addSubtitle}
            onSeek={seek}
          />
        </div>

        <footer className="footer">
          <div className="footer-brand">
            <FileVideo size={17} />
            <strong>SUBFORGE</strong>
          </div>
          <span>Open source. Free forever.</span>
          <button className="footer-export" onClick={() => exportFile("vtt")}>
            Export WebVTT
          </button>
          <span>v1.0.0</span>
        </footer>
      </div>
    </main>
  );
}

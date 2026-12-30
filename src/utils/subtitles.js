export function formatTime(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);

  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const ms = Math.floor((safe % 1) * 1000);

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(secs).padStart(2, "0")
  ].join(":") + "," + String(ms).padStart(3, "0");
}

export function parseTime(time) {
  const normalized = time.trim().replace(",", ".");
  const parts = normalized.split(":");

  if (parts.length !== 3) {
    throw new Error("Invalid timestamp: " + time);
  }

  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  const seconds = Number(parts[2]);

  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    !Number.isFinite(seconds) ||
    hours < 0 ||
    minutes < 0 ||
    minutes >= 60 ||
    seconds < 0 ||
    seconds >= 60
  ) {
    throw new Error("Invalid timestamp: " + time);
  }

  return hours * 3600 + minutes * 60 + seconds;
}

export function parseSRT(content) {
  const blocks = content
    .replace(/^\uFEFF/, "")
    .replace(/\r/g, "")
    .trim()
    .split(/\n\s*\n/);

  const subtitles = [];

  for (const block of blocks) {
    const lines = block.split("\n");
    const timeIndex = lines.findIndex(line => line.includes("-->"));

    if (timeIndex === -1) continue;

    const [start, end] = lines[timeIndex]
      .split("-->")
      .map(value => value.trim().split(/\s+/)[0]);

    const text = lines.slice(timeIndex + 1).join("\n").trim();

    if (!text) continue;

    subtitles.push({
      id: crypto.randomUUID(),
      start: parseTime(start),
      end: parseTime(end),
      text
    });
  }

  return subtitles.sort((a, b) => a.start - b.start);
}

export function exportSRT(subtitles) {
  return subtitles.map((subtitle, index) => {
    return `${index + 1}
${formatTime(subtitle.start)} --> ${formatTime(subtitle.end)}
${subtitle.text}`;
  }).join("\n\n") + "\n";
}

export function exportVTT(subtitles) {
  const body = subtitles.map(subtitle => {
    const start = formatTime(subtitle.start).replace(",", ".");
    const end = formatTime(subtitle.end).replace(",", ".");

    return `${start} --> ${end}\n${subtitle.text}`;
  }).join("\n\n");

  return `WEBVTT\n\n${body}\n`;
}

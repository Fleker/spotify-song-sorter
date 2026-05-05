const fs = require('fs');
const path = require('path');

function generateReport(songs) {
  const date = new Date().toISOString().slice(0, 10);
  const filename = `report-${date}.md`;
  const filePath = path.join(process.cwd(), filename);

  const lines = [
    `# Liked Songs Not in Any Playlist`,
    ``,
    `Generated: ${new Date().toLocaleString()}`,
    `Total: ${songs.length} song${songs.length === 1 ? '' : 's'}`,
    ``,
  ];

  for (const song of songs) {
    lines.push(`- [${song.name} — ${song.artists}](${song.url})`);
  }

  fs.writeFileSync(filePath, lines.join('\n'));
  return filename;
}

module.exports = { generateReport };

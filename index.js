require('dotenv').config();

const { authenticate } = require('./src/auth');
const { getLikedSongs, getAllPlaylistTrackIds } = require('./src/spotify');
const { generateReport } = require('./src/report');

const REQUIRED_ENV = ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET', 'SPOTIFY_REDIRECT_URI'];

function checkEnv() {
  const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error('Missing required environment variables:');
    missing.forEach((k) => console.error(`  ${k}`));
    console.error('\nCopy .env.example to .env and fill in your credentials.');
    process.exit(1);
  }
}

async function main() {
  checkEnv();

  let spotify;
  try {
    spotify = await authenticate();
  } catch (err) {
    console.error('Authentication failed:', err.message);
    process.exit(1);
  }

  const [likedSongs, playlistTrackIds] = await Promise.all([
    getLikedSongs(spotify),
    getAllPlaylistTrackIds(spotify),
  ]);

  const unsorted = likedSongs.filter((song) => !playlistTrackIds.has(song.id));

  console.log(`\n${unsorted.length} liked song${unsorted.length === 1 ? '' : 's'} not in any playlist.`);

  if (unsorted.length === 0) {
    console.log('Nothing to report.');
    return;
  }

  const filename = generateReport(unsorted);
  console.log(`Report written to: ${filename}`);
}

main().catch((err) => {
  console.error('Unexpected error:', err.message);
  process.exit(1);
});

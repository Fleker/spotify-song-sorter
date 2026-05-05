async function fetchAllPages(apiFn, options = {}) {
  const results = [];
  let offset = 0;
  const limit = options.limit || 50;

  while (true) {
    const data = await apiFn({ ...options, limit, offset });
    const items = data.body.items;
    results.push(...items);
    if (results.length >= data.body.total) break;
    offset += limit;
  }

  return results;
}

async function getLikedSongs(spotify) {
  process.stdout.write('Fetching liked songs');
  const items = await fetchAllPages(
    (opts) => spotify.getMySavedTracks(opts),
    { limit: 50 }
  );
  console.log(` — found ${items.length}`);

  return items.map((item) => ({
    id: item.track.id,
    name: item.track.name,
    artists: item.track.artists.map((a) => a.name).join(', '),
    url: item.track.external_urls.spotify,
  }));
}

async function getPlaylistTrackIds(spotify, playlistId) {
  const items = await fetchAllPages(
    (opts) => spotify.getPlaylistTracks(playlistId, opts),
    { limit: 100 }
  );
  // items can have null tracks (e.g. local files)
  return new Set(items.filter((i) => i.track && i.track.id).map((i) => i.track.id));
}

async function getAllPlaylistTrackIds(spotify) {
  process.stdout.write('Fetching playlists');
  const playlists = await fetchAllPages(
    (opts) => spotify.getUserPlaylists(opts),
    { limit: 50 }
  );
  console.log(` — found ${playlists.length}`);

  const allIds = new Set();

  const skipped = [];

  for (let i = 0; i < playlists.length; i++) {
    const playlist = playlists[i];
    process.stdout.write(`  Scanning playlist ${i + 1}/${playlists.length}: ${playlist.name}\r`);
    try {
      const ids = await getPlaylistTrackIds(spotify, playlist.id);
      for (const id of ids) allIds.add(id);
    } catch (err) {
      skipped.push(playlist.name);
    }
  }

  if (skipped.length) {
    console.log(`\nSkipped ${skipped.length} playlist(s) due to errors:`);
    skipped.forEach((name) => console.log(`  - ${name}`));
  }

  process.stdout.write('\n');
  return allIds;
}

module.exports = { getLikedSongs, getAllPlaylistTrackIds };

# README Auditor Memory — spotify-sorter

## Project Identity
- Name: spotify-sorter
- Language: Node.js (no version constraint; modern Node assumed)
- Type: CLI tool
- License: Apache-2.0
- Copyright holder: not specified by user; omit from LICENSE or leave generic

## Key Files
- Entry point: `index.js`
- Start commands: `node index.js` or `npm start`
- Package manager: npm
- Auth tokens cached in: `.tokens.json`
- Env config: `.env` (copied from `.env.example`)
- Output: `report-YYYY-MM-DD.md` in project root

## Spotify OAuth Details
- Flow: Authorization Code
- Local callback server port: 8888
- Redirect URI: `http://localhost:8888/callback`
- Scopes needed: user-library-read, playlist-read-private (inferred)
- Dashboard URL: https://developer.spotify.com/dashboard

## User Preferences
- No emojis in any files
- Spotify setup section is the highest-priority section
- Prefer step-by-step numbered instructions for auth setup

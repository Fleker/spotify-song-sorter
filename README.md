# spotify-sorter

A Node.js CLI tool that finds Liked Songs on Spotify that have not been added to any playlist, and writes a markdown report listing each one.

## Description

spotify-sorter connects to your Spotify account, fetches your entire Liked Songs library and every track across all your playlists, then computes the difference. Any Liked Song that does not appear in at least one playlist is written to a dated markdown report file. The report includes the song name, artist, and a direct Spotify link for each track.

This is useful for keeping your music library organized — if you liked a song, you probably meant to file it somewhere.

## Prerequisites

- Node.js (any modern LTS version, e.g. 18 or later)
- A Spotify account
- A Spotify Developer application (see [Spotify App Setup](#spotify-app-setup) below)

## Installation

```bash
git clone https://github.com/your-username/spotify-sorter.git
cd spotify-sorter
npm install
```

## Configuration

The tool reads credentials from a `.env` file in the project root.

Copy the example file to get started:

```bash
cp .env.example .env
```

Then open `.env` and fill in your Spotify app credentials:

```
SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
```

See the [Spotify App Setup](#spotify-app-setup) section below for how to obtain these values.

## Spotify App Setup

Every user must create their own Spotify Developer application to obtain a Client ID and Client Secret. This is a one-time setup that takes about two minutes.

1. Go to [https://developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) and log in with your Spotify account.

2. Click **Create app**.

3. Fill in any **App name** and **App description** — the values do not matter for personal use.

4. In the **Redirect URIs** field, type exactly:
   ```
   http://127.0.0.1:8100/callback
   ```
   Then click **Add**. The URI must appear in the list before you save — do not skip the Add step.

5. Under **Which API/SDKs are you planning to use?**, check the **Web API** checkbox.

6. Click **Save**.

7. You are now on the app dashboard. Click **Settings** in the top-right corner to open the app settings page.

8. Copy the **Client ID** displayed on the settings page.

9. Click **View client secret** to reveal the **Client Secret**, then copy it.

10. Paste both values into your `.env` file:
    ```
    SPOTIFY_CLIENT_ID=<paste Client ID here>
    SPOTIFY_CLIENT_SECRET=<paste Client Secret here>
    ```

## Usage

### First run

On the first run, the tool needs you to authorize it with your Spotify account:

```bash
node index.js
```

or

```bash
npm start
```

The tool will print an authorization URL to the terminal. Open that URL in your browser, review the requested permissions, and click **Agree**. Spotify will redirect your browser to `http://127.0.0.1:8100/callback`, which the tool's local server handles automatically.

Once authorization is complete, the tool proceeds to fetch your library and generate the report. Your access and refresh tokens are saved to `.tokens.json` in the project directory so you do not need to authorize again.

### Subsequent runs

After the first authorization, you can run the tool at any time without browser interaction:

```bash
node index.js
```

Tokens are refreshed automatically if they have expired.

## Output

The tool writes a file named `report-YYYY-MM-DD.md` (using today's date) to the project directory.

Example filename: `report-2026-05-04.md`

The report is a markdown list. Each entry links the song title and artist directly to the track on Spotify:

```markdown
# Liked Songs Not in Any Playlist

- [Song Title - Artist Name](https://open.spotify.com/track/...)
- [Another Song - Another Artist](https://open.spotify.com/track/...)
```

If all your Liked Songs are already in at least one playlist, the report will indicate that no unorganized tracks were found.

## Project Structure

```
spotify-sorter/
├── index.js          # Main entry point
├── .env.example      # Template for environment variables
├── .env              # Your credentials (not committed to git)
├── .tokens.json      # Saved OAuth tokens after first run (not committed to git)
├── package.json
└── report-YYYY-MM-DD.md  # Generated report (created on each run)
```

## Contributing

Contributions are welcome. Please open an issue to discuss a change before submitting a pull request. Make sure any new code follows the existing style and that the tool still runs correctly end-to-end before opening a PR.

## License

This project is licensed under the [Apache-2.0 License](LICENSE).

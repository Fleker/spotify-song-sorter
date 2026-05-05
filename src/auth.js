const http = require('http');
const fs = require('fs');
const path = require('path');
const SpotifyWebApi = require('spotify-web-api-node');

const TOKENS_FILE = path.join(__dirname, '..', '.tokens.json');

function createSpotifyApi() {
  return new SpotifyWebApi({
    clientId: process.env.SPOTIFY_CLIENT_ID,
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
    redirectUri: process.env.SPOTIFY_REDIRECT_URI,
  });
}

function loadTokens() {
  if (!fs.existsSync(TOKENS_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(TOKENS_FILE, 'utf8'));
  } catch {
    return null;
  }
}

function saveTokens(tokens) {
  fs.writeFileSync(TOKENS_FILE, JSON.stringify(tokens, null, 2));
}

function waitForCode(port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, `http://127.0.0.1:${port}`);
      if (url.pathname !== '/callback') return;

      const code = url.searchParams.get('code');
      const error = url.searchParams.get('error');

      res.writeHead(200, { 'Content-Type': 'text/html' });
      if (code) {
        res.end('<html><body><h2>Authorization successful!</h2><p>You can close this tab and return to the terminal.</p></body></html>');
        server.close();
        resolve(code);
      } else {
        res.end(`<html><body><h2>Authorization failed.</h2><p>Error: ${error}</p></body></html>`);
        server.close();
        reject(new Error(`Spotify authorization error: ${error}`));
      }
    });

    server.listen(port, '127.0.0.1', () => {});
    server.on('error', reject);
  });
}

async function authenticate() {
  const spotify = createSpotifyApi();
  const scopes = ['user-library-read', 'playlist-read-private', 'playlist-read-collaborative'];
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI;
  const redirectPort = new URL(redirectUri).port;

  const stored = loadTokens();
  if (stored) {
    spotify.setAccessToken(stored.accessToken);
    spotify.setRefreshToken(stored.refreshToken);

    // Attempt to refresh
    try {
      const data = await spotify.refreshAccessToken();
      spotify.setAccessToken(data.body.access_token);
      saveTokens({
        accessToken: data.body.access_token,
        refreshToken: stored.refreshToken,
      });
      return spotify;
    } catch {
      // Stored tokens are invalid — fall through to re-auth
    }
  }

  const authUrl = spotify.createAuthorizeURL(scopes, 'state');

  console.log('\nOpen this URL in your browser to authorize the app:\n');
  console.log(authUrl);
  console.log('\nWaiting for authorization...');

  const code = await waitForCode(redirectPort);
  const tokenData = await spotify.authorizationCodeGrant(code);

  spotify.setAccessToken(tokenData.body.access_token);
  spotify.setRefreshToken(tokenData.body.refresh_token);

  saveTokens({
    accessToken: tokenData.body.access_token,
    refreshToken: tokenData.body.refresh_token,
  });

  console.log('Authorization successful.\n');
  return spotify;
}

module.exports = { authenticate };

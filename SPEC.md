# Spotify Sorter

This is a Node.js project which can be run from the command line. It connects to a user's Spotify account. When the primary command is run, it does the following:

1. Query all user's Liked Songs
1. Query and expand all songs saved in all user playlists

The program will then check which Liked Songs are _NOT_ in a user playlist and write it out as a report markdown file. Each line will be a list item containing the song name, song artist, and a URL to deeplink to Spotify.

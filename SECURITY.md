# Security

Please report problems privately through the repository's Security tab ("Report a vulnerability"), not a public issue.
The app holds no API keys and uses no analytics. Inside Claude, saved data lives in the viewer's private area of the artifact database. In the standalone page it is saved unencrypted in that browser's local storage, and anyone who can use the browser can read it. Other pages on the same web address can read it too, so host it on its own domain. No saved data goes into this repository.

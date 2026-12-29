# Shadow Bot 🌑

A multipurpose Discord bot for chill communities. It uses Discord slash commands.

## Commands
- Fun: `/8ball`, `/roll`, `/avatar`
- Info: `/ping`, `/serverinfo`, `/userinfo`, `/help`
- Moderation: `/clear`, `/kick`, `/ban`, `/timeout`

## Run locally
1. Install Node.js 20 or newer.
2. Download/clone this repository and run `npm install`.
3. Set environment variables `DISCORD_TOKEN` and `CLIENT_ID`.
4. Run `npm start`.

`CLIENT_ID` is the Discord application's Application ID (Developer Portal → General Information). `DISCORD_TOKEN` is the bot token (Developer Portal → Bot → copy/reset token). Keep the token private and add it only as a secret/environment variable on your host. Never commit it to GitHub.

## Hosting
Configure `DISCORD_TOKEN` and `CLIENT_ID` as environment variables on your host, then use the start command `npm start`. For a public bot, authorize it with the `bot` and `applications.commands` OAuth2 scopes. Grant only permissions needed for enabled moderation features; the bot's role must be above members it moderates.
# Discord Alert Bot

A local Discord bot that checks product availability and posts restock alerts.

The MVP target is the **Steam Deck OLED 512 GB**. The code should stay generic enough to add other product restock checks later.

## MVP Scope

- Run locally on one machine
- Alert one Discord server
- Manage watched products from a config file
- Poll about once per hour
- Post alerts only
- Start with simple HTTP scraping where possible

Hourly polling is a reasonable first pass for Steam Deck availability. If restocks prove short-lived, move to 15-30 minutes.

## Planned Shape

- **Alert source**: checks one watch target and returns alerts
- **Product restock source**: first source type, starting with Steam Deck OLED 512 GB
- **Notifier**: sends alerts to Discord
- **Config adapter**: loads watches from JSON
- **Scraping adapter**: fetches and parses product pages

This keeps the bot expandable without tying the whole app to one website.

## Why TypeScript

This project uses TypeScript because Discord integration is the center of the MVP. `discord.js` has a strong ecosystem, TypeScript gives us clear contracts for alerts and config, and Node is a good fit for async network work.

Python is still a good option later if scraping becomes the harder part of the product.

## Requirements

- Node.js 20+
- A Discord application and bot token from the Discord Developer Portal

## Setup

```bash
npm install
cp .env.example .env
cp config/watches.example.json config/watches.json
```

Fill in `.env`, then deploy commands:

```bash
npm run deploy:commands
```

Run locally:

```bash
npm run dev
```

## Commands

- `/ping` checks bot latency.
- `/scrape url:<url>` fetches a page title and summary metadata.

The `/scrape` command is temporary developer tooling. The main MVP flow will be scheduled product checks that post alerts automatically.

## Product Alerts

Watches are loaded from `config/watches.json`. Local state for duplicate suppression is written to `data/alert-state.json` by default. Both files are ignored by Git; keep `config/watches.example.json` updated when the watch shape changes.

The bot starts alert polling after Discord login. The default watch polls the Steam Deck page hourly and posts to `DISCORD_ALERT_CHANNEL_ID` when the Steam Deck OLED 512 GB listing appears available.

Run unit tests:

```bash
npm test
```

## Notes On Scraping

Start with simple HTTP scraping whenever possible. Use browser automation only when a site truly requires JavaScript rendering, login flows, or interaction. Always respect a site's terms, robots policy, rate limits, and authentication boundaries.

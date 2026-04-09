# Setup Guide

## Prerequisites

- Node.js 18+
- MongoDB (local or remote)
- Telegram Bot Token (from [@BotFather](https://t.me/BotFather))

## Installation

```bash
git clone <this-repo>
cd cmd-hub-boilerplate
npm install
```

## Configuration

### 1. Bot Token

Edit `config.json`:
```json
{
    "bot": {
        "token": "1234567890:ABCdefGHIjklMNOpqrsTUVwxyz",
        "admin_id": 123456789,
        "name": "MyBot"
    }
}
```

Get your `admin_id` by messaging [@userinfobot](https://t.me/userinfobot) on Telegram.

### 2. MongoDB

Default connection: `mongodb://localhost:27017/my-cmd-hub-app`

Change in `config.json`:
```json
{
    "server": {
        "database": {
            "mongoose": {
                "connectionUri": "mongodb://your-host:27017/",
                "connectionOptions": { "dbName": "my-db-name" }
            }
        }
    }
}
```

### 3. Proxy (optional)

Set environment variables in your shell:
```bash
export ALL_PROXY=socks5://127.0.0.1:1080   # SOCKS proxy
# or
export HTTPS_PROXY=http://127.0.0.1:8080   # HTTP proxy
```

## Running

```bash
# Development (with hot TypeScript compilation)
npm run start:ts

# Production build
npm run build
node build/src/index.js
```

## First Run

1. Start the bot
2. Open Telegram, find your bot
3. Send `/start` — you'll need admin approval (the first user is auto-created as admin)
4. Try `/help` to see all commands
5. Try `/greet YourName` — interactive argument builder
6. Try `/counter MyCounter` — full service with dashboard

## Project Structure

```
src/
├── index.ts              # Bootstrap — creates bot, registers commands, starts
├── config.ts             # Re-exports SDK config (extend here for app config)
├── commands.ts           # Register your commands and services
└── counter-service/      # Example service
    ├── service-data.ts   # Data types with @CmdArgument decorators
    └── service.ts        # Service logic
```

## Next Steps

- [Create your first command](first-command.md)
- [Create your first service](first-service.md)

# CLAUDE.md

## Build & Run

```bash
npm install              # Install dependencies
npm run start:ts         # Run with ts-node (development)
npm run build            # Compile TypeScript → ./build/
```

Requires MongoDB running locally (default: `mongodb://localhost:27017/`).

## TypeScript Path Aliases

| Alias | Path |
|-------|------|
| `@core/*` | `./node_modules/@cmd-hub/core/src/*` |
| `@logger` | `./node_modules/@cmd-hub/core/src/application/logger` |
| `@config` | `./src/config` |
| `@utils/*` | `./node_modules/@cmd-hub/core/src/utils/*` |

Strict mode and decorators enabled.

## Architecture

This is a Telegram bot app built on `@cmd-hub/core` SDK.

### Bootstrap (`src/index.ts`)
1. `CmdDispatcher<TgContext>` — command routing
2. `initializeCommands()` — registers function commands + services
3. `TelegramUI` — Telegram bot with builder, dashboard, message lifecycle
4. `AppCmdhub` — application lifecycle (MongoDB, signals, lock)

### Commands (`src/commands.ts`)
- Function commands: return result immediately
- Services: long-running with dashboard, progress, persistence

### Service Pattern (`src/counter-service/`)
- `service-data.ts` — `@CmdArgument` decorated config/params/messages classes
- `service.ts` — extends `BaseCommandService`, implements `runWrapper`, `terminateWrapper`, `receiveMsg`, `clone`

### Key APIs
- `this.sendToWorld(msg)` — send message to dashboard/user
- `this.emit('progress', name, current, total)` — progress bars
- `this.registerIntercom({id, label, icon})` — custom dashboard buttons
- `await this.setSessionDataValue(key, value)` — persist to MongoDB
- `this.isRunning()` — check if service should continue

## Config
- `config.json` — bot token, MongoDB URI, log level (bootstrap)
- MongoDB `SystemConfig` — app settings via `/config` command
- MongoDB `UserConfig` — per-user preferences
- MongoDB `AccountModule` — per-service saved config via `/sconfig`

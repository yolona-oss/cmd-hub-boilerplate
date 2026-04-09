# cmd-hub Boilerplate

A ready-to-use template for building Telegram bots with the **@cmd-hub/core** SDK.

> **[Full Documentation](docs/index.md)** — setup guide, API reference, examples

## What's Included

- **Counter Service** — a simple service demonstrating all cmd-hub features:
  - `@CmdArgument` decorated config/params/messages
  - Interactive builder with inline keyboard buttons
  - Dashboard with progress bars
  - Intercom custom action buttons
  - Session persistence (survives restarts)
  - Pause/resume/stop controls

- **Greet Command** — a simple function command with positional and pair arguments

## Quick Start

```bash
# Install dependencies
npm install

# Edit config.json — set your bot token
# Edit .env if needed

# Run in development
npm run start:ts

# Build for production
npm run build
```

## Project Structure

```
src/
├── index.ts              # Bootstrap — creates UI, dispatcher, starts app
├── config.ts             # Re-exports SDK config
├── commands.ts           # Register commands and services
└── counter-service/
    ├── service-data.ts   # Config, params, messages, session data types
    └── service.ts        # Service implementation
```

## Available Commands

| Command | Type | Description |
|---------|------|-------------|
| `/counter <name>` | service | Counter with dashboard, progress, intercom |
| `/greet <name>` | function | Greeting with style options |
| `/help` | built-in | Show all commands |
| `/services` | built-in | List active services |
| `/dashboard [service]` | built-in | Show/foreground dashboard |
| `/sconfig [service]` | built-in | View/edit saved service configs |
| `/sinfo [service]` | built-in | Show service runtime state |
| `/config [module]` | built-in | View/edit app config |
| `/calibrate` | built-in | Calibrate message width |
| `/wipe_chat` | built-in | Clear all messages |

## Creating Your Own Service

1. Create `src/my-service/service-data.ts` — define config/params/messages with `@CmdArgument`
2. Create `src/my-service/service.ts` — extend `BaseCommandService`, implement `runWrapper`, `terminateWrapper`, `receiveMsg`, `clone`
3. Register in `src/commands.ts`

### Service Lifecycle

```
User invokes /my_service
  → Builder collects args via inline buttons
  → service.Initialize() — loads session from MongoDB
  → Dashboard auto-created with progress bars
  → service.run() → runWrapper() executes
  → receiveMsg() handles user commands (pause, stop, custom)
  → service.terminate() → saves session → dashboard detaches
```

### Key APIs

```typescript
// Send message to user (appears in dashboard)
this.sendToWorld("Processing item 5/100")

// Send error
this.sendToError("Network timeout")

// Progress bars on dashboard
this.emit('progress' as any, 'downloading', 50, 100)
this.emit('progress' as any, 'downloading.file1', 30, 50)
this.emit('progressStatus' as any, 'downloading.file1', 'done')

// Custom dashboard buttons
this.registerIntercom({ id: 'export', label: 'Export', icon: '📄' })

// Persist data across restarts
await this.setSessionDataValue('myKey', myValue)
await this.setConfigValue('setting', value)

// Check if still running (for loop control)
while (this.isRunning()) { ... }
```

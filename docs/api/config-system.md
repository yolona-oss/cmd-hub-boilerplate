# Config System

Three-tier configuration: bootstrap (file), system (MongoDB shared), user (MongoDB per-user).

## Scopes

### Bootstrap (`config.json`)
Read before MongoDB connects. Required for startup.

| Module | Fields |
|--------|--------|
| `bot` | token, admin_id, name |
| `server` | database URI, fileStorage, ngrok, port |
| `ui` | show_logo, show_commands, dev_mode |
| `logging` | log_level, log_to_file |

### System (MongoDB `SystemConfig`)
Shared across all users. Set via `/config` command.

Any plugin can register a system-scoped module:
```typescript
import { ConfigRegistry } from '@core/config-registry'

ConfigRegistry.register({
    name: 'mymodule',
    scope: 'system',
    defaults: { apiKey: '', timeout: 5000 },
    sensitive: ['apiKey']  // masked in /config display
})
```

### User (MongoDB `UserConfig`)
Per-user overrides. Priority: user > system > defaults.

```typescript
ConfigRegistry.register({
    name: 'preferences',
    scope: 'user',
    defaults: { messageWidth: 72, theme: 'default' }
})
```

## Reading Config

```typescript
// Async — works for all scopes
const cfg = await ConfigRegistry.get<MyType>('mymodule')
const userCfg = await ConfigRegistry.get<MyType>('preferences', userId)

// Sync — bootstrap only
const boot = ConfigRegistry.getBootstrap<BootType>('bot')
```

## Commands

| Command | Description |
|---------|-------------|
| `/config` | List all config modules with scope |
| `/config <module>` | Show module values (sensitive masked) |
| `/config <module> <key> <value>` | Set a value |
| `/sconfig` | List services with saved MongoDB configs |
| `/sconfig <service>` | Show saved service config |
| `/sconfig <service> <key> <value>` | Update service config |
| `/sconfig <service> --clear` | Reset to defaults |
| `/sinfo <service>` | Full runtime + DB state dump |

## Migration

On first startup after MongoDB connects, `ConfigRegistry.migrateToMongoDB()` copies non-bootstrap sections from `config.json` into MongoDB. After migration, system/user configs are managed entirely in MongoDB.

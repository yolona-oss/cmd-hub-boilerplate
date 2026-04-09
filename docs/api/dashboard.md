# Dashboard

The dashboard is an auto-updating Telegram message that shows service output, progress, and controls.

## Auto-Creation

Dashboards are created automatically when a service starts. Disable with `-noDashboard` param.

## Channels

Togglable output sections. Each can be enabled/disabled via inline buttons.

| Channel | Icon | Default | Content |
|---------|------|---------|---------|
| Progress | ⏳ | On | Progress bars |
| Message | 📧 | On | `sendToWorld()` output |
| Error | ❗ | On | `sendToError()` output |
| Log | 🔍 | Off | `emit("liveLog")` output |

## Progress Bars

### Simple
```typescript
this.emit('progress' as any, 'downloading', 50, 100)
```
```
⏳ Progress:
downloading: [============>---------] [50%] 50/100
```

### Nested (parent auto-aggregates)
```typescript
this.emit('progress' as any, 'scraping.google', 30, 100)
this.emit('progress' as any, 'scraping.avito', 20, 100)
```
```
⏳ Progress:
scraping: [=====>--------------------] [25%] 50/200
 google:  [========>-----------------] [30%] 30/100
 avito:   [=====>--------------------] [20%] 20/100
```

### Status
```typescript
this.emit('progressStatus' as any, 'scraping.google', 'done')
this.emit('progressStatus' as any, 'scraping.yandex', 'failed')
this.emit('progressStatus' as any, 'scraping.bing', 'skipped')
```
```
scraping: [============>-----] [60%] 60/100
 google:  [=================>] [100%] 100/100
 yandex:  FAILED
 bing:    SKIPPED
 avito:   [=====>------------] [20%] 20/100
```

Failed/skipped children are excluded from parent aggregation.

### Indentation
Each nesting level adds 1 space. Supports arbitrary depth:
```
level0: [====>---] [50%]
 level1: [===>----] [40%]
  level2: [==>-----] [30%]
```

## Intercom — Custom Action Buttons

Services can register custom buttons:

```typescript
// In runWrapper() or receiveMsg():
this.registerIntercom({ id: 'export', label: 'Export CSV', icon: '📄' })
this.registerIntercom({ id: 'reset', label: 'Reset', icon: '🔄' })
```

Dashboard renders:
```
Row 1: [⏳ Progress ✔] [📧 Msg ✔] [❗ Err ✔] [🔍 Log ✗]   ← toggles
Row 2: [⏳ Pause] [✖ Stop]                                    ← ctrl
Row 3: [📄 Export CSV] [🔄 Reset]                              ← intercom
```

Handle clicks in `receiveMsg`:
```typescript
async receiveMsg(msg: string, args: string[]) {
    case 'export': await this.doExport(); break
    case 'reset': this.counter = 0; break
}
```

Dynamic — add/remove at any time:
```typescript
this.removeIntercom('reset')  // removes button, re-renders
```

## Dashboard Commands

| Command | Action |
|---------|--------|
| `/dashboard` | List services with dashboard status |
| `/dashboard <service>` | Foreground — re-sends dashboard at bottom of chat |

## Lifecycle

| Event | Dashboard behavior |
|-------|-------------------|
| Service starts | Dashboard created, buttons visible |
| Service running | Auto-updates via `editMessage` (500ms debounce) |
| Service ends | Buttons removed, text stays as snapshot |
| `/dashboard <name>` | Old message deleted, new one at bottom |
| `/wipe_chat` | Dashboard message deleted |

## Message Budget

Telegram limit: 4096 chars. Dashboard uses up to 4090.

Priority: header → progress → channels (newest lines first). If a channel can't fit all lines, oldest are dropped with "... N older lines trimmed" note.

Disable channels to give more space to others.

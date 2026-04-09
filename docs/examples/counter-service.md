# Counter Service Example

The included counter service demonstrates every cmd-hub feature in a simple, readable implementation.

## What It Does

Counts from 0 to `maxCount` at a configurable interval. Shows progress on a dashboard with real-time updates, supports pause/resume/stop, persists count across restarts, and has a custom "Save Snapshot" button.

## Usage

```
/counter "My Counter"
```

Builder shows:
```
🔨 Run CmdBuilder
Building command: → "counter"
 - <name> - Counter name/label
 - [interval] = 1000 - Count interval in ms
 - [maxCount] = 100 - Maximum count
 - [sessionId] - Session to restore from
 - [reset] - Start from zero
```

## Features Demonstrated

### 1. Config with @CmdArgument
`service-data.ts` — three data classes:

```typescript
class CounterConfig extends GlobalServiceConfig {
    @CmdArgument({ required: true, position: 1, description: "Counter name" })
    name!: string

    @CmdArgument({ pairOptions: ["500", "1000", "2000"], defaultValue: "1000" })
    interval?: string
}
```

### 2. Session Persistence
Saves count every 25 ticks. On restart, resumes from saved value:

```typescript
// Restore
if (!reset && this.data.sessionData?.count) {
    this.count = this.data.sessionData.count
}

// Save
await this.setSessionDataValue('count', this.count)
```

### 3. Progress Bars
```typescript
this.emit('progress' as any, 'counting', this.count, maxCount)
```

Dashboard shows:
```
⏳ Progress:
counting: [============>---------] [60%] 60/100
```

### 4. Intercom (Custom Buttons)
```typescript
this.registerIntercom({ id: 'snapshot', label: 'Save Snapshot', icon: '📸' })
```

Handled in `receiveMsg`:
```typescript
case 'snapshot':
    await this.saveSnapshot()
    this.sendToWorld(`Snapshot saved at count=${this.count}`)
    break
```

### 5. Interactive Controls
```typescript
async receiveMsg(msg: string, args: string[]) {
    case 'pause': this.isPaused = true; break
    case 'resume': this.isPaused = false; break
    case 'stop': await this.terminate(); break
    case 'set':
        this.count = Number(args[0])
        break
}
```

### 6. Dashboard
Auto-created with channels and buttons:
```
⚙ counter | session: default_session
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏳ Progress:
counting: [============>-----] [60%] 60/100
📧 Msg:
  Started "My Counter" from 0
  My Counter: 10/100
  My Counter: 20/100

[⏳ Progress ✔] [📧 Msg ✔] [❗ Err ✔] [🔍 Log ✗]
[⏳ Pause] [✖ Stop]
[📸 Save Snapshot]
```

### 7. Multiple Sessions
```
/counter "Alpha" -s alpha    → independent counter
/counter "Beta" -s beta      → another independent counter
/counter "Alpha" -s alpha    → resumes from saved count
```

## File Structure

```
src/counter-service/
├── service-data.ts
└── service.ts
```

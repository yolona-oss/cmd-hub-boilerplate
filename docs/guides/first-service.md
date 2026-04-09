# Your First Service

Services are long-running processes with a dashboard, progress bars, persistence, and interactive controls.

## 1. Define Data Types

Create `src/my-service/service-data.ts`:

```typescript
import { GlobalServiceConfig, GlobalServiceParam, GlobalServiceMessages, CmdServiceData } from '@core/ui/types/command/service'
import { CmdArgument } from '@core/ui'

// Config: persistent settings
export class MyConfig extends GlobalServiceConfig {
    @CmdArgument({ required: true, position: 1, description: "Task name" })
    task!: string

    @CmdArgument({ required: false, description: "Speed", pairOptions: ["slow", "fast"], defaultValue: "fast" })
    speed?: string
}

// Params: per-session flags
export class MyParams extends GlobalServiceParam {
    @CmdArgument({ required: false, standalone: true, description: "Fresh start" })
    reset?: string
}

// Messages: interactive commands while running
export class MyMessages extends GlobalServiceMessages {
    @CmdArgument({ required: false, standalone: true, description: "Pause" })
    pause?: void

    @CmdArgument({ required: false, standalone: true, description: "Stop" })
    stop?: void
}

// Session data persisted to MongoDB
export interface MySessionData {
    progress: number
    results: string[]
}

export type MyServiceDataType = CmdServiceData<MyConfig, MyParams, MyMessages, MySessionData>

export const myDefaultData: MyServiceDataType = new CmdServiceData(
    new MyConfig(), new MyParams(), new MyMessages()
)
```

**Data flow:**
- `GlobalServiceConfig` — base class, adds nothing (extend for shared settings)
- `GlobalServiceParam` — adds `sessionId`, `s`, `noDashboard` params
- `GlobalServiceMessages` — adds `echo` message command

## 2. Implement the Service

Create `src/my-service/service.ts`:

```typescript
import { BaseCommandService } from '@core/ui/types/command/service'
import { BLANK_USER_ID } from '@core/ui/command-processor'
import { myDefaultData, MyServiceDataType } from './service-data'

export const MY_SERVICE_NAME = 'myservice'
export const MY_SERVICE_DESC = 'My custom service'

export class MyService extends BaseCommandService<MyServiceDataType> {
    private isPaused = false

    constructor(
        userId: string = BLANK_USER_ID,
        inputData: Partial<MyServiceDataType> = {},
        name: string = MY_SERVICE_NAME
    ) {
        super(userId, myDefaultData, inputData, name)
    }

    // Required: create a new instance for a different user
    clone(userId: string, inputData: Partial<MyServiceDataType> = {}, newName?: string) {
        return new MyService(userId, inputData, newName ?? MY_SERVICE_NAME)
    }

    // Required: handle user commands while running
    async receiveMsg(msg: string, args: string[]): Promise<void> {
        switch (msg) {
            case 'pause':
                this.isPaused = true
                this.sendToWorld("Paused")
                break
            case 'resume':
                this.isPaused = false
                this.sendToWorld("Resumed")
                break
            case 'stop':
                await this.terminate()
                break
        }
    }

    // Required: main service logic
    protected async runWrapper(): Promise<void> {
        const task = this.data.config.task ?? 'unnamed'
        const speed = this.data.config.speed === 'slow' ? 2000 : 500

        // Restore from session
        let progress = this.data.sessionData?.progress ?? 0

        this.sendToWorld(`Starting "${task}" from ${progress}`)

        while (this.isRunning() && progress < 100) {
            if (!this.isPaused) {
                progress++
                this.emit('progress' as any, 'working', progress, 100)

                if (progress % 20 === 0) {
                    this.sendToWorld(`${task}: ${progress}%`)
                    await this.setSessionDataValue('progress', progress)
                }
            }
            await new Promise(r => setTimeout(r, speed))
        }

        await this.setSessionDataValue('progress', progress)
        this.sendToWorld(`${task}: done at ${progress}%`)
    }

    // Required: cleanup on terminate
    protected async terminateWrapper(): Promise<void> {
        // Save final state
    }
}
```

## 3. Register

In `src/commands.ts`:

```typescript
import { MyService, MY_SERVICE_NAME, MY_SERVICE_DESC } from './my-service/service'

// In initializeCommands array:
{
    command: { command: MY_SERVICE_NAME, description: MY_SERVICE_DESC },
    invokable: new MyService()
}
```

## 4. Run It

```
/myservice "build report"
```

The builder shows inline buttons for all arguments. After filling in, the service starts with a dashboard:

```
⚙ myservice | session: default_session
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏳ Progress:
working: [============>---------] [60%] 60/100
📧 Msg:
  Starting "build report" from 0
  build report: 20%
  build report: 40%
  build report: 60%

[⏳ Progress ✔] [📧 Msg ✔] [❗ Err ✔] [🔍 Log ✗]
[⏳ Pause] [✖ Stop]
```

## Key APIs

### Sending Output
```typescript
this.sendToWorld("message")     // → dashboard message channel
this.sendToError("error msg")   // → dashboard error channel
this.emit("liveLog", ["line1"]) // → dashboard log channel
```

### Progress Bars
```typescript
// Simple bar
this.emit('progress' as any, 'name', current, total)

// Nested bars (parent aggregates from children)
this.emit('progress' as any, 'download.file1', 50, 100)
this.emit('progress' as any, 'download.file2', 30, 100)
// Parent "download" shows 80/200 automatically

// Mark failed/done
this.emit('progressStatus' as any, 'download.file1', 'done')
this.emit('progressStatus' as any, 'download.file2', 'failed')
```

### Custom Dashboard Buttons (Intercom)
```typescript
// Register action button
this.registerIntercom({ id: 'export', label: 'Export', icon: '📄' })

// Handle in receiveMsg:
case 'export':
    // do export
    break

// Remove when no longer needed
this.removeIntercom('export')
```

### Session Persistence
```typescript
// Save
await this.setSessionDataValue('myKey', value)
await this.setConfigValue('setting', value)

// Read (set during initSession)
this.data.sessionData.myKey
this.data.config.setting

// Resume from saved state
const saved = this.data.sessionData?.progress ?? 0
```

### Session IDs
```
/myservice -s alpha    → uses session "alpha"
/myservice -s beta     → uses session "beta" (independent)
/myservice             → uses "default_session"
```

Each session has its own `sessionData` in MongoDB. Config is shared across sessions.

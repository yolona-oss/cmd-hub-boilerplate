# Service Lifecycle

## Lifecycle Flow

```
User types /my_service
  ↓
Builder collects arguments (inline keyboard)
  ↓
service.clone(userId, inputData) — creates instance for this user
  ↓
service.Initialize() — loads/creates MongoDB session
  ↓
Dashboard created and attached
  ↓
service.run() → runWrapper() — your main logic
  ↓
(user interacts via dashboard buttons)
  ↓
receiveMsg(cmd, args) — handles pause/stop/custom
  ↓
runWrapper() returns OR terminate() called
  ↓
terminateWrapper() — your cleanup logic
  ↓
emit("done") — dashboard detaches, service removed from active list
```

## Abstract Methods

### `runWrapper(): Promise<void>`
Your main service logic. Runs after `Initialize()`. The service auto-terminates when this returns.

```typescript
protected async runWrapper() {
    while (this.isRunning()) {
        // do work
        await sleep(1000)
    }
}
```

### `terminateWrapper(): Promise<void>`
Cleanup when service stops. Save final state here.

```typescript
protected async terminateWrapper() {
    await this.setSessionDataValue('finalCount', this.count)
}
```

### `receiveMsg(msg: string, args: string[]): Promise<void>`
Handle interactive commands from the user (via `/msg` or dashboard buttons).

```typescript
async receiveMsg(msg: string, args: string[]) {
    switch (msg) {
        case 'pause': this.isPaused = true; break
        case 'stop': await this.terminate(); break
    }
}
```

### `clone(userId, inputData?, newName?): BaseCommandService`
Create a new instance. Called by the framework when a user starts the service.

```typescript
clone(userId: string, inputData: Partial<MyDataType> = {}) {
    return new MyService(userId, inputData)
}
```

## Persistence

### Session Data
Per-session state. Different sessions (via `-s sessionName`) have independent data.

```typescript
// Save
await this.setSessionDataValue('results', myArray)

// Read (populated after Initialize)
const saved = this.data.sessionData?.results ?? []
```

### Config
Shared across all sessions for this service + user.

```typescript
// Save
await this.setConfigValue('apiKey', key)

// Read
const key = this.data.config.apiKey
```

### Config Merge Priority
When a service starts: `defaults ← DB saved config ← user builder input`

User input always wins over saved values. Saved values fill in what the user didn't specify.

## Built-in Commands for Services

| Command | Description |
|---------|-------------|
| `/services` | List registered + active services |
| `/stop <service>` | Stop a running service |
| `/msg <service> <cmd> [args]` | Send message to running service |
| `/dashboard [service]` | Show/foreground dashboard |
| `/sconfig [service]` | View/edit saved MongoDB config |
| `/sinfo [service]` | Show full runtime + DB state |

## Multiple Sessions

```
/myservice -s project_alpha    → session "project_alpha"
/myservice -s project_beta     → session "project_beta"
/myservice                     → session "default_session"
```

Each session independently persists `sessionData`. Config is shared.

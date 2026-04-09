# Commands vs Services

## When to Use a Command

Use a **function command** when:
- The task completes immediately (lookup, calculation, API call)
- No long-running process
- No need for pause/resume/stop
- No dashboard or progress tracking

```typescript
invokable: async function(args, ctx) {
    const result = doSomething(args.get('input'))
    await ctx.reply(result)
}
```

## When to Use a Service

Use a **service** when:
- The task runs for seconds/minutes/hours
- User needs to monitor progress
- User needs to pause/resume/stop
- State should survive restarts
- You want a dashboard with real-time updates

```typescript
class MyService extends BaseCommandService<MyDataType> {
    protected async runWrapper() {
        while (this.isRunning()) {
            // do work
            this.sendToWorld("progress update")
            await sleep(1000)
        }
    }
}
```

## Comparison

| Feature | Command | Service |
|---------|---------|---------|
| Execution | One-shot | Long-running |
| Dashboard | No | Yes (auto) |
| Progress bars | No | Yes |
| Pause/Resume | No | Yes |
| Session persistence | No | Yes (MongoDB) |
| Custom buttons | No | Yes (intercom) |
| Builder UI | Yes (args) | Yes (config + params) |
| Multiple instances | N/A | Per user + per session |
| Auto-terminate | N/A | On completion or stop |

## Hybrid Approach

A command can start a service:

```typescript
invokable: async function(args, ctx, uiImpl) {
    // Quick validation
    if (!isValid(args.get('input'))) {
        await ctx.reply("Invalid input")
        return
    }
    // The builder will invoke the service after this
}
```

Or a service can be a thin wrapper:

```typescript
protected async runWrapper() {
    const result = await heavyComputation(this.data.config)
    this.sendToWorld(result)
    // Service auto-terminates when runWrapper returns
}
```

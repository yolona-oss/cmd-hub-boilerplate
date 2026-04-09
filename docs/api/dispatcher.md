# Command Dispatcher

The `CmdDispatcher` manages command registration, routing, and the handler chain.

## Registration

```typescript
const handler = new CmdDispatcher<TgContext>()

handler.registerMany([
    {
        command: { command: "greet", description: "Greet someone", args: new GreetArgs() },
        invokable: async (args, ctx) => { await ctx.reply("Hello!") }
    },
    {
        command: { command: "worker", description: "Start worker" },
        invokable: new WorkerService()
    },
])

handler.done()  // Finalizes — registers built-in commands, validates
```

## Handler Chain

When a command arrives, it passes through handlers in order:

```
1. Custom handlers (cancel, execute actions)
2. Context switch handler
3. Builder handler (argument collection)
4. Sequence handler (prev/next commands)
5. Invocation handler (compile args, invoke command/service)
```

## Built-in Commands

Automatically registered by `done()`:

| Category | Commands |
|----------|----------|
| Help | `/help`, `/chelp <cmd>` |
| Services | `/stop`, `/run`, `/msg`, `/services` |
| Sequences | `/next`, `/back`, `/cancel` |
| Account | `/setv`, `/getv`, `/remove` |
| Aliases | `/alias`, `/unalias`, `/list_aliases` |
| UI | `/calibrate`, `/dashboard`, `/sconfig`, `/config`, `/sinfo` |

## Active Service Management

```typescript
dispatcher.UserActiveServices(userId)      // get running services for user
dispatcher.isServiceActive(userId, name)   // check if service is running
dispatcher.terminateService(userId, name)  // stop a service
dispatcher.getRegistredServiceNames()      // list all registered service names
```

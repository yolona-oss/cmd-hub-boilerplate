# Your First Command

Commands are one-shot functions that execute and return a result.

## 1. Define Arguments

Create a class with `@CmdArgument` decorated properties:

```typescript
import { CmdArgument } from '@core/ui/types/command'

class PingArgs {
    @CmdArgument({
        required: true,
        position: 1,
        description: "Host to ping"
    })
    host!: string

    @CmdArgument({
        required: false,
        description: "Number of pings",
        pairOptions: ["1", "3", "5", "10"],
        defaultValue: "3"
    })
    count?: string
}
```

### Argument Types

| Type | Decorator | Button format | User interaction |
|------|-----------|---------------|-----------------|
| **Positional** | `position: 1` | `--host` | Click button → type value |
| **Pair** | (default, no position/standalone) | `--count` | Click button → pick option or type |
| **Standalone** | `standalone: true` | `-verbose` | Click to toggle on/off |

### Options

| Option | Type | Description |
|--------|------|-------------|
| `required` | boolean | Must be filled before execute |
| `description` | string | Shown in builder UI |
| `position` | number | Positional argument order (1-based) |
| `standalone` | boolean | Toggle flag (no value) |
| `pairOptions` | string[] or async function | Autocomplete options shown as buttons |
| `defaultValue` | string | Pre-filled if user doesn't set |
| `validator` | (value: string) => boolean | Validate user input |

## 2. Register the Command

In `src/commands.ts`:

```typescript
{
    command: {
        command: "ping",
        description: "Ping a host",
        args: new PingArgs()
    },
    invokable: async function(args, ctx) {
        const host = args.getOrThrow('host')
        const count = args.get('count') ?? '3'
        await ctx.reply(`Pinging ${host} ${count} times...`)
    }
}
```

## 3. Argument Access

The `args` parameter is a `CmdArgumentProxy`:

```typescript
args.get('name')         // string | undefined
args.getOrThrow('name')  // string (throws if missing)
args.getPos(1)           // get by position number
args.has('name')         // boolean
```

## 4. Return Types

Control how the response message is handled:

```typescript
// Result (default) — stays in chat forever
return { success: true, markup: { text: "Done!" } }

// System — auto-deleted after 60s
return { success: true, markup: { text: "Processing..." }, messageType: 'system' }
```

## Command Sequences

Chain commands with `next`/`prev`:

```typescript
{
    command: { command: "step1", description: "First step", next: ["step2"] },
    invokable: async (_, ctx) => { await ctx.reply("Step 1 done. Now run /step2") }
},
{
    command: { command: "step2", description: "Second step", prev: "step1" },
    invokable: async (_, ctx) => { await ctx.reply("Step 2 done!") }
}
```

`/step2` only works after `/step1` has been executed.

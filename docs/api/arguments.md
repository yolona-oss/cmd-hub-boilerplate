# Command Arguments — @CmdArgument

## Overview

The `@CmdArgument` decorator defines how command/service arguments are collected from the user via the interactive inline keyboard builder.

## Argument Types

### Pair (default)
Named arguments with a value. User clicks the button, then types or selects a value.

```typescript
@CmdArgument({
    required: false,
    description: "City name",
    pairOptions: ["Moscow", "London", "Tokyo"],
    defaultValue: "Moscow"
})
city?: string
```

Builder shows: `[--city]` → user clicks → picks from options or types.

### Positional
Arguments identified by position, not name. User clicks, then types a value.

```typescript
@CmdArgument({
    required: true,
    position: 1,
    description: "Search query"
})
query!: string
```

Builder shows: `[--query]` → user clicks → types value in next message.

### Standalone
Toggle flags — click to enable, click again to disable. No value needed.

```typescript
@CmdArgument({
    required: false,
    standalone: true,
    description: "Enable verbose output"
})
verbose?: string
```

Builder shows: `[-verbose]` → click toggles ✔/✗.

## Options Reference

```typescript
@CmdArgument({
    required: boolean,              // Must be set before execute (default: false)
    description: string,            // Shown in builder UI
    
    // Type selectors (use one or none):
    position?: number,              // Positional arg (1-based)
    standalone?: boolean,           // Toggle flag
    // If neither: pair arg (default)
    
    // Value helpers:
    pairOptions?: string[]          // Static options shown as buttons
        | (cmdName, dispatcher, manager) => Promise<string[]>,  // Dynamic options
    defaultValue?: string,          // Pre-filled value
    validator?: (value: string) => boolean,  // Validate user input
})
```

## Dynamic Options

`pairOptions` can be an async function that generates options at build time:

```typescript
@CmdArgument({
    required: false,
    description: "Export format",
    pairOptions: async () => ExporterRegistry.available()
})
format?: string
```

The function receives `(commandName, dispatcher, manager)` for context-aware options:

```typescript
@CmdArgument({
    pairOptions: async (_, handler, owner) => {
        return handler.UserActiveServices(String(owner.userId)).map(s => s.name)
    }
})
service?: string
```

## Argument Contexts

For services, arguments are grouped into contexts:

| Context | Class Base | When shown | Persists to |
|---------|-----------|------------|-------------|
| `config` | `extends GlobalServiceConfig` | Before start | AccountModule.data.config |
| `params` | `extends GlobalServiceParam` | Before start | Used at runtime only |
| `message` | `extends GlobalServiceMessages` | While running (via /msg) | N/A |

All contexts are shown simultaneously in the builder. The builder auto-switches context when clicking an arg from a different group.

## Accessing Arguments

### In function commands:
```typescript
invokable: async function(args: CmdArgumentProxy, ctx) {
    args.get('name')          // string | undefined
    args.getOrThrow('name')   // string (throws if missing)
    args.getPos(1)            // positional by number
    args.has('verbose')       // boolean (standalone check)
}
```

### In services:
Arguments are available as `this.data.config.*`, `this.data.params.*` after `Initialize()`.

```typescript
protected async runWrapper() {
    const city = this.data.config.city    // from config context
    const reset = this.data.params.reset  // from params context
}
```

# Message Lifecycle

Automatic cleanup of transient bot messages to keep the chat tidy.

## Message Types

| Type | TTL | Deleted when |
|------|-----|-------------|
| `result` | never | Only `/wipe_chat` |
| `system` | 60s | Auto-timer |
| `builder` | on build end | 5s after build completes/cancels |
| `dashboard` | on detach | Service ends (kept as snapshot) or `/wipe_chat` |

## How It Works

Every message sent through the framework is tracked with a type. Messages with a TTL get a timer that auto-deletes them. Messages without a TTL are event-driven (deleted on specific triggers).

### Persistence Across Restarts

Tracked messages are persisted to MongoDB (`PendingDelete` collection). On startup, pending deletes from the previous session are executed. This handles the case where the bot crashes with active timers.

## Setting Message Type

### In command handlers:
```typescript
return {
    success: true,
    markup: { text: "Temporary notification" },
    messageType: 'system'  // auto-deleted after 60s
}
```

Default (no `messageType`): `'result'` for text-only, `'builder'` for messages with buttons.

### What's auto-tagged:
- Builder markup messages → `'builder'`
- Service errors, "already active", "started" → `'system'`
- Bot notifications (online/offline) → `'system'`
- Auth messages (welcome, approve/reject) → `'system'`
- User text input during build → `'builder'`
- Unrecognized text (not a /command) → `'system'`
- Command results → `'result'` (kept)

## Built-in Commands

| Command | Effect |
|---------|--------|
| `/wipe_chat` | Deletes all messages: history + lifecycle-tracked + dashboards |

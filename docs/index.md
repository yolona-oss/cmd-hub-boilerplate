# @cmd-hub/core Documentation

A TypeScript framework for building interactive Telegram bots with command processing, service lifecycle, dashboards, progress bars, and persistent config.

## Getting Started

- [Setup Guide](guides/setup.md) — install, configure, and run
- [Your First Command](guides/first-command.md) — create a function command
- [Your First Service](guides/first-service.md) — create a long-running service

## Core Concepts

- [Commands vs Services](guides/commands-vs-services.md) — when to use which
- [Command Arguments](api/arguments.md) — `@CmdArgument` decorator, types, validation
- [Service Lifecycle](api/service-lifecycle.md) — init, run, terminate, sessions
- [Dashboard](api/dashboard.md) — channels, progress bars, intercom buttons
- [Message Lifecycle](api/message-lifecycle.md) — auto-delete, tracking, types
- [Config System](api/config-system.md) — bootstrap, system, per-user configs

## API Reference

- [BaseCommandService](api/service-lifecycle.md) — service base class
- [CmdDispatcher](api/dispatcher.md) — command registration and routing
- [ServiceDashboard](api/dashboard.md) — dashboard rendering and controls
- [ProgressTracker](api/dashboard.md#progress-bars) — progress bar system
- [ConfigRegistry](api/config-system.md) — modular config management
- [MessageLifecycleManager](api/message-lifecycle.md) — message cleanup

## Examples

- [Counter Service](examples/counter-service.md) — full-featured example (included in boilerplate)

## UML Diagrams

PlantUML source files in `docs/diagrams/`. Render with any PlantUML viewer or [PlantText](https://www.planttext.com/).

- [Command Flow](diagrams/command-flow.puml) — sequence: user input → handler chain → response
- [Service Lifecycle](diagrams/service-lifecycle.puml) — state diagram: registered → running → done
- [Class Diagram](diagrams/class-diagram.puml) — core classes and relationships
- [Builder States](diagrams/builder-states.puml) — parser state machine (IDLE, PAIR, POSITIONAL, etc.)
- [Message Lifecycle](diagrams/message-lifecycle.puml) — sequence: track → timer/event → delete → persist
- [Config System](diagrams/config-system.puml) — three-tier config: bootstrap, system, user
- [Data Persistence](diagrams/data-persistence.puml) — MongoDB schema: Manager → Account → Module → Session
- [Dashboard Layout](diagrams/dashboard-layout.puml) — wireframe: channels, progress, button groups

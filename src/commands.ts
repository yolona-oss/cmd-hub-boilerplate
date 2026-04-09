import { BaseUIContext } from '@core/ui'
import { ICmdRegisterManyEntry } from '@core/ui/command-processor'
import { CmdArgument } from '@core/ui/types/command'
import { CounterService, COUNTER_NAME, COUNTER_DESCRIPTION } from './counter-service/service'

// === Example function command ===

class GreetArgs {
    @CmdArgument({
        required: true,
        position: 1,
        description: "Your name"
    })
    name!: string

    @CmdArgument({
        required: false,
        description: "Greeting style",
        pairOptions: ["formal", "casual", "pirate"],
        defaultValue: "casual"
    })
    style?: string
}

export function initializeCommands<Ctx extends BaseUIContext>(): ICmdRegisterManyEntry<Ctx> {
    return [
        // Simple function command with arguments
        {
            command: {
                command: "greet",
                description: "Greet someone",
                args: new GreetArgs()
            },
            invokable: async function(args, ctx: BaseUIContext) {
                const name = args.getOrThrow('name')
                const style = args.get('style') ?? 'casual'

                const greetings: Record<string, string> = {
                    formal: `Good day, ${name}. It is a pleasure to make your acquaintance.`,
                    casual: `Hey ${name}! What's up? 👋`,
                    pirate: `Ahoy, ${name}! Welcome aboard, ye scallywag! 🏴‍☠️`,
                }

                await ctx.reply(greetings[style] ?? greetings.casual)
            }
        },

        // Counter service — demonstrates all cmd-hub service features
        {
            command: {
                command: COUNTER_NAME,
                description: COUNTER_DESCRIPTION,
            },
            invokable: new CounterService()
        },
    ]
}

import { GlobalServiceConfig, GlobalServiceParam, GlobalServiceMessages, CmdServiceData } from '@core/ui/types/command/service'
import { CmdArgument } from '@core/ui'

// === Config: persistent settings for the service ===
export class CounterConfig extends GlobalServiceConfig {
    @CmdArgument({
        required: false,
        description: "Count interval in milliseconds",
        pairOptions: ["500", "1000", "2000", "5000"],
        defaultValue: "1000"
    })
    interval?: string

    @CmdArgument({
        required: false,
        description: "Maximum count to reach before stopping",
        pairOptions: ["10", "50", "100", "1000"],
        defaultValue: "100"
    })
    maxCount?: string

    @CmdArgument({
        required: true,
        position: 1,
        description: "Counter name/label"
    })
    name!: string
}

// === Params: per-session runtime params ===
export class CounterParams extends GlobalServiceParam {
    @CmdArgument({
        required: false,
        standalone: true,
        description: "Start from zero (ignore saved state)"
    })
    reset?: string
}

// === Messages: interactive commands while running ===
export class CounterMessages extends GlobalServiceMessages {
    @CmdArgument({
        required: false,
        standalone: true,
        description: "Pause counting"
    })
    pause?: void

    @CmdArgument({
        required: false,
        standalone: true,
        description: "Resume counting"
    })
    resume?: void

    @CmdArgument({
        required: false,
        standalone: true,
        description: "Stop and save"
    })
    stop?: void

    @CmdArgument({
        required: false,
        description: "Set counter to a specific value",
    })
    set?: string
}

// === Session data: persisted across restarts ===
export interface CounterSessionData {
    count: number
    history: number[]
}

// === Combined type ===
export type CounterServiceDataType = CmdServiceData<
    CounterConfig,
    CounterParams,
    CounterMessages,
    CounterSessionData
>

export const counterDefaultData: CounterServiceDataType = new CmdServiceData(
    new CounterConfig(),
    new CounterParams(),
    new CounterMessages()
)

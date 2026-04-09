import { BaseCommandService } from '@core/ui/types/command/service'
import { BLANK_USER_ID } from '@core/ui/command-processor'
import { counterDefaultData, CounterServiceDataType } from './service-data'
import log from '@logger'

export const COUNTER_NAME = 'counter'
export const COUNTER_DESCRIPTION = 'Simple counter service — demonstrates all cmd-hub features'

export class CounterService extends BaseCommandService<CounterServiceDataType> {
    private count = 0
    private isPaused = false

    constructor(
        userId: string = BLANK_USER_ID,
        inputData: Partial<CounterServiceDataType> = {},
        name: string = COUNTER_NAME
    ) {
        super(userId, counterDefaultData, inputData, name)
    }

    clone(userId: string, inputData: Partial<CounterServiceDataType> = {}, newName: string = COUNTER_NAME) {
        return new CounterService(userId, inputData, newName)
    }

    async receiveMsg(msg: string, args: string[]): Promise<void> {
        switch (msg) {
            case 'pause':
                this.isPaused = true
                this.sendToWorld("Counter paused")
                break
            case 'resume':
                this.isPaused = false
                this.sendToWorld("Counter resumed")
                break
            case 'stop':
                await this.terminate()
                break
            case 'set':
                if (args.length > 0 && !isNaN(Number(args[0]))) {
                    this.count = Number(args[0])
                    this.sendToWorld(`Counter set to ${this.count}`)
                } else {
                    this.sendToWorld("Usage: set <number>")
                }
                break
            case 'snapshot':
                await this.saveSnapshot()
                this.sendToWorld(`Snapshot saved at count=${this.count}`)
                break
            default:
                this.sendToWorld(`Unknown: ${msg}`)
        }
    }

    protected async runWrapper(): Promise<void> {
        const interval = parseInt(this.data.config.interval ?? '1000')
        const maxCount = parseInt(this.data.config.maxCount ?? '100')
        const counterName = this.data.config.name ?? 'counter'
        const reset = this.data.params.reset

        // Register intercom actions
        this.registerIntercom({ id: 'snapshot', label: 'Save Snapshot', icon: '📸' })

        // Restore from session if not resetting
        if (!reset && this.data.sessionData?.count) {
            this.count = this.data.sessionData.count
            this.sendToWorld(`Resumed "${counterName}" from ${this.count}`)
        } else {
            this.count = 0
            this.sendToWorld(`Started "${counterName}" from 0`)
        }

        // Emit initial progress
        this.emit('progress' as any, 'counting', this.count, maxCount)

        while (this.isRunning() && this.count < maxCount) {
            if (!this.isPaused) {
                this.count++

                // Progress bar update
                this.emit('progress' as any, 'counting', this.count, maxCount)

                // Message every 10 counts
                if (this.count % 10 === 0) {
                    this.sendToWorld(`${counterName}: ${this.count}/${maxCount}`)
                }

                // Periodic save every 25 counts
                if (this.count % 25 === 0) {
                    await this.saveSnapshot()
                }
            }

            await new Promise(r => setTimeout(r, interval))
        }

        await this.saveSnapshot()

        if (this.count >= maxCount) {
            this.sendToWorld(`${counterName}: reached ${maxCount} — done!`)
        }
    }

    protected async terminateWrapper(): Promise<void> {
        await this.saveSnapshot()
        log.info(`Counter "${this.data.config.name}" terminated at ${this.count}`)
    }

    private async saveSnapshot(): Promise<void> {
        try {
            await this.setSessionDataValue('count', this.count)
            const history = this.data.sessionData?.history ?? []
            history.push(this.count)
            await this.setSessionDataValue('history', history.slice(-20)) // keep last 20
        } catch (e: any) {
            log.debug(`Counter save failed: ${e.message ?? e}`)
        }
    }
}

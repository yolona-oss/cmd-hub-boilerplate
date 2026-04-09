import { AppCmdhub } from '@core/cmdhub'
import { CmdDispatcher } from '@core/ui/command-processor'
import { TgContext, TelegramUI } from '@core/ui/impls/telegram'
import { getInitialConfig } from '@core/config'
import log from '@logger'

import { initializeCommands } from './commands'

type Ctx = TgContext

async function bootstrap() {
    const handler = new CmdDispatcher<Ctx>()
    const cmds = initializeCommands<Ctx>()
    handler.registerMany(cmds)
    handler.done()

    const cfg = getInitialConfig()
    const ui = new TelegramUI(cfg.bot.token, handler)

    const app = new AppCmdhub(ui)

    app.setErrorInterceptor(function(error: Error, _origin: any) {
        log.error(`Internal error: ${error}`)
    })

    await app.Initialize()
    app.run()
}

bootstrap()

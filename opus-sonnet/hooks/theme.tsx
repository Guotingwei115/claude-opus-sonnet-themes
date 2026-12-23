import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Look, Room } from '../types'
import { fit } from './fit'
import { makeColors } from './make-colors.js'
import { place, readLayout } from './place'
import { SCENES } from './scenes.js'

const NAME = 'opus-sonnet'
// 舊版的欄位意義不同，換名稱才不會讀到舊值
const room = atom({ plugin: 'opus-sonnet', key: 'view' }, { pane: 0, shut: false, free: 0, rail: '288px' } as Room)

const opus = makeColors({
  label: 'Opus',
  only: 'dark',
  roles: { accent: '#e0a24e', danger: '#e0685c', success: '#8fb573', warning: '#e3b04b', pro: '#c58bb0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1a0c13',
        'surface-1': '#22111a',
        'surface-2': '#2a1620',
        'surface-3': '#301a25',
        'text-primary': '#f8ebd8',
        'text-secondary': '#dcc7b2',
        'text-muted': '#bca291',
      },
    },
  },
})

const sonnet = makeColors({
  label: 'Sonnet',
  only: 'light',
  roles: { accent: '#c4502f', danger: '#b5303a', success: '#3f7d54', warning: '#9a6a10', pro: '#5a62a6' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f3efe4',
        'surface-1': '#f8f5ec',
        'surface-2': '#fdfbf5',
        'text-primary': '#26303a',
        'text-secondary': '#475260',
        'text-muted': '#5c6672',
      },
    },
  },
})

const LOOKS: Record<Look, ThemeSetArgs> = {
  opus: {
    colors: opus.theme,
    overrideColorScheme: 'dark',
    backdrop: { scene: 'opus', glass: { blur: 14, tint: '#1a0c13', opacity: 0.72 } },
  },
  sonnet: {
    colors: sonnet.theme,
    overrideColorScheme: 'light',
    backdrop: { scene: 'sonnet', glass: { blur: 14, tint: '#fdfaf2', opacity: 0.74 } },
  },
}

const ALT: Record<Look, string> = {
  opus: '橘髮指揮家站在管風琴前揮動指揮棒，五線譜以她為圓心展開',
  sonnet: '橘髮詩人與小鳥，身旁是依韻腳上色的十四行詩',
}

// 對話區右緣的捲軸與邊距，不算在回報的寬度裡
const EDGE = 24
let seen: number | undefined
let last: number | undefined
let still = 0
let cap = 0
let isSide = false
let isDue = false

async function settle($: EngineInterface) {
  still = seen === last ? still + 1 : 0
  isDue ||= still === 0
  last = seen

  // 側邊對話只有一小格寬，版面以主對話存下的為準
  if (isSide && still % 5 === 0) {
    const main = (await $.store.get('view')) as Room | undefined

    if (main && JSON.stringify(main) !== JSON.stringify(await read($, room))) {
      await update($, room, () => main)
    }
  }
  // 拖動途中不算，寬度停下來才處理；讀不到版面就先照寬度顯示，每秒再試
  if (seen === undefined || !isDue || still % 5 !== 2) {
    return
  }
  const pane = seen
  const layout = await Promise.all([
    $.mcp.call('ccd_view', 'get_layout', {}),
    $.mcp.call('ccd_window', 'get_window_layout', {}),
  ])
    .then(([view, frame]) => readLayout(view, frame))
    .catch(() => undefined)
  isDue = layout === undefined
  isSide = layout?.side === true

  if (isSide) {
    return
  }
  const now = place(await read($, room), pane, layout)
  await update($, room, () => now)

  if (layout) {
    await $.store.set('view', now)
  }
}

const isLook = (value: unknown): value is Look => value === 'opus' || value === 'sonnet'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: NAME,
      description: '切換主題：opus（深色）、sonnet（淺色）、off（關閉）',
      argumentHint: 'opus|sonnet|off',
    })
    const saved = (await $.store.get('look')) ?? 'opus'
    const kept = (await $.store.get('view')) as Room | undefined

    // 先用上次的版面，新對話一開始就看得到人物
    if (kept) {
      await update($, room, now => (now.pane === 0 ? kept : now))
    }
    if (isLook(saved)) {
      await $.theme.set(LOOKS[saved])
    }
    $.clock.every(200, () => settle($))

    return next(e)
  })

  on('command.run', { command: NAME }, async ($, e) => {
    const pick = e.args.trim().toLowerCase()

    if (isLook(pick)) {
      await $.store.set('look', pick)
      const set = await $.theme.set(LOOKS[pick])
      $.ui.invalidate('ui.render')

      return { text: set.isDrawn ? `已切換為 ${pick} 主題。` : `已切換為 ${pick} 主題，畫面連上後就會顯示。` }
    }
    if (pick === 'off') {
      await $.store.set('look', 'off')
      await $.theme.clear()
      $.ui.invalidate('ui.render')

      return { text: '已關閉主題。' }
    }

    return { text: `用法：/${NAME} opus｜sonnet｜off` }
  })

  // 輸入框旁的欄位會附上對話區寬度（以字元計）。文字欄到頂時固定 768px，用它換算成像素。
  // 畫面函式不能存值，所以先記下來，由 session.start 的計時器寫入
  on('ui.render', { component: 'BesidePrompt' }, ($, e, next) => {
    const cells = e.viewport?.columns

    if (e.surface === 'desktop' && cells !== undefined) {
      cap = Math.max(cap, cells)
      seen = Math.round((e.props.floatColumns * 768) / (cap + 0.5)) + EDGE
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    const { scene, plugin } = e.props

    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || plugin !== NAME || !isLook(scene)) {
      return next(e)
    }
    const source = SCENES[scene].replace('/*fit*/', fit(await read($, room), scene))
    const { Svg } = $.ui.resolve(e)

    return <Svg source={source} alt={ALT[scene]} isInteractive />
  })
}

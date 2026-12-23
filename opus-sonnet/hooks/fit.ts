import type { Look, Room } from '../types'

/** 文字欄最寬 768px；兩側空隙就是人物與詩可用的地方 */
const TEXT = 768

/**
 * 依對話區寬度排版。背景鋪滿整個視窗，所以由視窗與對話區的寬度差判斷右側面板：
 * 差距超過左側欄的最大寬度，就是面板開著，這時改從左側欄的右緣算起。
 * App 的左側欄可拖動範圍是 200 到 420px，面板最窄約 280px，兩者不會混淆。
 *
 * Sonnet 的詩在轉折（volta）處分兩半：前八行在左（fL），後六行在人物頭頂（fV）。
 * 視窗高度不夠時先縮小人物，再不夠就把後六行接回左邊。
 */
export function fit({ pane, rail, shut }: Room, look: Look): string {
  const gap = (pane - TEXT) / 2

  if (gap < 90) {
    return '.fR,.fL,.fA,.fV{display:none}'
  }
  // 文字欄的霧面會往外多蓋約 70px
  const free = gap - Math.min(70, gap * 0.14)
  const girl = Math.min(1, free / 574)
  const arcs = Math.min(0.92, (free - 24) / 470)
  const page = Math.min(1, (free - 20) / 306)
  const left = Math.round((free - 306 * page) / 2)
  const over = Math.round((free - 470 * arcs) / 2)
  const at = (name: string, x: string, y: string, scale: number, from: string) =>
    `.${name}{transform:translate(calc(${x}),${y}) scale(${scale.toFixed(3)}) translate(${from})}`
  const row = (start: string, edge: string) =>
    at('fR', edge, '100vh', girl, '-1920px,-1080px') +
    at('fA', `${edge} - ${over}px`, '64px', arcs, '-1864px,-90px') +
    at('fL', `${start} + ${left}px`, '64px', page, '-276px,-232px') +
    at('fV', `${start} + ${left}px`, '64px', page, '-276px,-232px')
  const side = shut ? '0px' : `clamp(200px, ${rail}, 420px)`
  const near = [shut ? '0px' : `100vw - ${pane}px`, '100vw'] as const
  const beside = [side, `${side} + ${pane}px`] as const
  const wide = `(min-width:${pane + (shut ? 60 : 445)}px)`

  // 後六行放在拱形圖案下方；人物高 821、詩高 300（縮放前）
  const top = Math.round(64 + 122 * arcs + 18)
  const raise = (scale: number) => {
    const tall = `(min-height:${Math.ceil(top + 300 * page + 14 + 821 * scale)}px)`
    const put = (edge: string) =>
      at('fR', edge, '100vh', scale, '-1920px,-1080px') + at('fV', `${edge} - ${left}px`, `${top}px`, page, '-590px,-583px')
    return `@media${tall}{${put(near[1])}}@media${wide} and ${tall}{${put(beside[1])}}`
  }

  return (
    row(...near) +
    `@media${wide}{${row(...beside)}}` +
    (look === 'sonnet' ? (girl > 0.62 ? raise(0.62) : '') + raise(girl) : '') +
    // 小到看不清的東西先收起，人物留到最後
    (page < 0.4 ? '.fL,.fA,.fV{display:none}' : page < 0.8 ? '.fL .v text,.fV .v text,.fL .vo,.fV .vo{display:none}' : '')
  )
}

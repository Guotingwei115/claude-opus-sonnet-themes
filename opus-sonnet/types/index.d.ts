/** pane 對話區寬（px，0 表示還沒量到或不顯示）；shut 左側欄收起；free 右側面板關著、左側欄打開時的對話區寬；rail 左側欄打開時的寬（CSS 算式） */
export type Room = { pane: number; shut: boolean; free: number; rail: string }

export type Look = 'opus' | 'sonnet'

declare module 'claude-code' {
  interface PluginState {
    'opus-sonnet': { view: Room }
  }
}

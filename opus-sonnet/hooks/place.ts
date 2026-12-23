import type { Room } from '../types'

/** App 回報的版面：左側欄是否收起、右側面板是否有分頁、是否分割畫面、自己是不是側邊對話 */
export type Layout = { shut: boolean; panel: boolean; split: boolean; side: boolean }

/**
 * App 不給左側欄寬度，所以在算得準的時候記下來，留給右側面板打開時用。
 * 右側面板開著但沒有分頁時，App 會說沒有面板，所以對話區變窄超過左側欄能拖動的幅度（220px）時，不當作左側欄變寬。
 */
export function place(old: Room, pane: number, layout: Layout | undefined): Room {
  if (!layout) {
    return { ...old, pane, shut: false }
  }
  const { shut, panel, split } = layout

  if (split) {
    return { ...old, pane: 0, shut }
  }
  if (!shut && !panel && pane > old.free - 235) {
    return { pane, shut, free: pane, rail: `100vw - ${pane}px` }
  }
  if (shut !== old.shut && old.pane > 0 && pane !== old.pane) {
    // 右側面板按比例佔寬度，開合左側欄時，變化的比例就是左側欄佔視窗的比例
    const share = (Math.abs(pane - old.pane) / Math.max(pane, old.pane)) * 100
    return { ...old, pane, shut, rail: `${share.toFixed(2)}vw` }
  }

  return { ...old, pane, shut }
}

const json = (result: { content?: unknown }): Record<string, any> => {
  const { content } = result
  const text = typeof content === 'string' ? content : (content as { text?: string }[] | undefined)?.[0]?.text
  return JSON.parse(text ?? '{}')
}

/** 由 App 兩個唯讀工具的回覆整理出版面 */
export function readLayout(view: { content?: unknown }, frame: { content?: unknown }): Layout {
  const { open_panes: open = [], panes_hidden: isHidden = false } = json(view)
  const { main_window: main = {}, this_session: self = {} } = json(frame)

  return {
    shut: main.sidebar_collapsed === true,
    panel: open.length > 0 && !isHidden,
    split: (main.panes?.length ?? 1) > 1,
    side: /side chat/i.test(self.shown_in ?? ''),
  }
}

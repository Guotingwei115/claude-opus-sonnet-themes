# Opus／Sonnet themes for Claude Desktop

Claude 桌面版（Code 分頁）的兩套動態主題，非官方粉絲作品。[English](#english)

| Opus（深色） | Sonnet（淺色） |
|---|---|
| ![Opus 主題](images/opus.png) | ![Sonnet 主題](images/sonnet.png) |
| 拉丁文「作品」。Claude 揮動指揮棒，五線譜在她身後展開，四個樂章依序推進。 | 「小歌」，也就是十四行詩。Claude 拿著羽毛筆，十四行詩逐行亮起，在轉折（volta）處分成左右兩半。 |

圖片為模擬畫面。

## 使用前必看：右側欄請放在紅框處

**這兩套主題的螢幕適配，是以「右側欄的面板放在對話區左下角」為前提設計的。** 請把側邊對話、終端機等面板從右側欄拉成獨立小視窗，放在下圖紅框的位置：

![Sonnet 的面板位置](images/layout-sonnet.png)

![Opus 的面板位置](images/layout-opus.png)

這樣人物、五線譜與詩都不會被擋住。如果面板留在右側欄：

- 對話區變窄，人物會縮小，詩與樂章牌會先收起；兩側各不到 90px 時，人物也會收起。
- 左右兩欄都開著時拖動左側欄，人物會偏移，因為 App 不提供側欄寬度。把左側欄收起再打開就會校正。

## 安裝

需要支援主題 mod 的 Claude 桌面版（Code 分頁）。

```
claude plugin marketplace add Guotingwei115/claude-opus-sonnet-themes
claude plugin install opus-sonnet@opus-sonnet-themes
```

開一個新對話並送出一則訊息，背景就會出現。送出第一則訊息前只有配色，這是 App 的限制。

| 指令 | 作用 |
|---|---|
| `/opus-sonnet opus` | 深色主題 |
| `/opus-sonnet sonnet` | 淺色主題 |
| `/opus-sonnet off` | 關閉主題 |

同一時間請只開一個主題 mod。移除：`claude plugin uninstall opus-sonnet@opus-sonnet-themes`

## 授權與來源

**限非商業使用。** 本專案公開原始碼，但因為有非商業限制，不屬於 OSI 定義的開源授權。

- **角色：** Claude 擬人形象與原始設定的權利屬於 [ZipZipPipe（胖次狐）](https://space.bilibili.com/4168597)。本專案是非商業二次創作，未經原作者背書，也無法代為授權角色本身。
- **本專案新增的部分**（程式、場景、詩、重繪與動畫）：[CC BY-NC-SA 4.0](LICENSE)，須署名、非商業、以相同方式分享。
- **設定圖參考：** [ai-chan-sheets](https://github.com/lmy414/ai-chan-sheets)（補全部分 CC BY-NC-SA 4.0）。
- **`make-colors.js`：** Claude 官方 mod 範例附的配色工具，原樣附上，不在本專案的授權範圍內。
- **參考過做法、未使用素材：** [gemini-chan-theme](https://github.com/OrangeOrcaDraws/gemini-chan-theme)、[Claude-Code-Theme](https://github.com/yuyyuOfficial/Claude-Code-Theme)、[The Last Pearl](https://github.com/RyanY2021/claude-theme-last-pearl)

插圖由 GPT 依角色設定重新繪製，再描成向量；程式與動畫由 Claude 製作。本專案與 Anthropic 無關。權利人若認為內容不妥，請開 Issue，會立即處理。

---

## English

Two animated, unofficial fan-made themes for Claude Desktop (Code tab): **Opus** (dark, Claude conducting her score) and **Sonnet** (light, Claude writing a fourteen-line sonnet).

**Layout requirement:** the themes are designed for side panels (side chat, terminal and so on) placed as floating windows in the **bottom-left corner of the conversation area**, inside the red box shown in the [Sonnet](images/layout-sonnet.png) and [Opus](images/layout-opus.png) layouts. If you keep panels docked on the right, the character shrinks or hides, and dragging the left sidebar can shift her. Collapse and reopen the left sidebar to fix that.

Install with the commands [above](#安裝), open a new conversation and send one message. Switch with `/opus-sonnet opus`, `/opus-sonnet sonnet` or `/opus-sonnet off`.

**Non-commercial use only.** The character design belongs to [ZipZipPipe](https://space.bilibili.com/4168597) and is not ours to license. Our own additions are under [CC BY-NC-SA 4.0](LICENSE). `make-colors.js` comes from Claude's official mod example and is not covered by that license. Not affiliated with Anthropic.

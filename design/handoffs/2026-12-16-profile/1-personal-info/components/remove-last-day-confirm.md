# remove-last-day-confirm

Remove the last day? — the small confirmation window

Source: `screens/personal-info-employment/export/QF13-RemoveEndingConfirm.html` (picture `screens/personal-info-employment/images/QF13-RemoveEndingConfirm.png`). Crop at 2×: `components/remove-last-day-confirm@2x.png`.

## Computed (final values)

```
div.qdlg — 400×160 · bg rgb(255, 255, 255) · radius 20px · padding 24px · shadow rgba(11, 11, 12, 0.14) 0px 8px 32px 0px
  h3 — 352×24 · "Remove the last day?" Inter Tight 18px/24px 600 rgb(11, 11, 12)
  p — 352×20 · "Kate’s employment goes on." Inter 14px/20px 400 rgb(69, 69, 74)
  div.zdf — 352×36 · gap 8px
    button.btn.sec — 76×36 · "Cancel" Inter 14px/20px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 8px · padding 0px 14px · gap 8px
    button.btn.pri — 139×36 · "Remove last day" Inter 14px/20px 500 rgb(255, 255, 255) · bg rgb(110, 22, 48) · border 1px solid rgba(0, 0, 0, 0) · radius 8px · padding 0px 14px · gap 8px
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.qdlg{width:400px;background:#fff;border-radius:20px;box-shadow:var(--shadow-3);padding:24px;box-sizing:border-box}
.qdlg h3{margin:0 0 8px;font:600 18px/24px var(--font-heading)}
.qdlg p{margin:0 0 24px;font:400 14px/20px var(--font-text);color:var(--text-secondary)}
.qdlg .zdf{display:flex;justify-content:flex-end;gap:8px}
.qdlg .btn{margin:0}
```

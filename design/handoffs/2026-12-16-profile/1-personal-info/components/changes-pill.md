# changes-pill

After Edit: "N changes · Cancel · Save" in the same bottom-right spot

Source: `screens/personal-info-sections/export/QA05-Changed.html` (picture `screens/personal-info-sections/images/QA05-Changed.png`). Crop at 2×: `components/changes-pill@2x.png`.

## Computed (final values)

```
div.qpill — 269×56 · bg rgb(255, 255, 255) · border 1px solid rgb(234, 234, 236) · radius 999px · padding 0px 10px · gap 8px · shadow rgba(11, 11, 12, 0.14) 0px 8px 32px 0px
  span.n — 92×20 · "2 changes" Inter 14px/20px 500 rgb(69, 69, 74) · padding 0px 8px 0px 14px
  button.btn.gh — 76×36 · "Cancel" Inter 14px/20px 500 rgb(69, 69, 74) · border 1px solid rgba(0, 0, 0, 0) · radius 999px · padding 0px 14px · gap 8px
  button.btn.pri — 63×36 · "Save" Inter 14px/20px 500 rgb(255, 255, 255) · bg rgb(110, 22, 48) · border 1px solid rgba(0, 0, 0, 0) · radius 999px · padding 0px 14px · gap 8px
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.qpill{position:fixed;right:40px;bottom:28px;height:56px;background:#fff;border:1px solid var(--border-divider);border-radius:999px;box-shadow:var(--shadow-3);display:flex;align-items:center;gap:8px;padding:0 10px 0 10px;font:500 14px/20px var(--font-text);z-index:5}
.qpill .n{padding:0 8px 0 14px;color:var(--text-secondary)}
.qpill .btn{border-radius:999px;margin:0}
```

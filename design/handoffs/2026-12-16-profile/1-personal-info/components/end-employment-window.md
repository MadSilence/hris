# end-employment-window

End employment window

Source: `screens/personal-info-employment/export/QE5-EndWindow.html` (picture `screens/personal-info-employment/images/QE5-EndWindow.png`). Crop at 2×: `components/end-employment-window@2x.png`.

## Computed (final values)

```
div.ew — 560×648 · bg rgb(255, 255, 255) · radius 24px · padding 40px · shadow rgba(11, 11, 12, 0.14) 0px 8px 32px 0px
  h3 — 480×28 · "End employment" Inter Tight 22px/28px 600 rgb(11, 11, 12)
  p — 480×40 · "Kate’s employment ends on the day you pick. Only the last da" Inter 14px/20px 400 rgb(69, 69, 74)
  div.zegrid — 480×70 · gap 20px
    div — 230×70
      label — 230×18 · "Last day" Inter 13px/18px 500 rgb(11, 11, 12)
        b — 7×16 · "*" Inter 13px/18px 600 rgb(110, 22, 48)
      span.zvf — 230×44 · "31 Dec 2026" Inter 15px/22px 400 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 8px · padding 0px 12px · gap 8px
        span.g — 83×0
        svg — 16×16 · icon rgb(107, 107, 112)
    div — 230×70
      label — 230×18 · "Notice given on" Inter 13px/18px 500 rgb(11, 11, 12)
      span.zvf — 230×44 · "1 Dec 2026" Inter 15px/22px 400 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 8px · padding 0px 12px · gap 8px
        span.g — 92×0
        svg — 16×16 · icon rgb(107, 107, 112)
  div.zesp — 480×28
  div — 480×68
    label — 480×18 · "Type" Inter 13px/18px 500 rgb(11, 11, 12)
    span.zseg — 360×42 · bg rgb(243, 243, 245) · radius 10px · padding 3px · gap 2px
      span.on — 100×36 · "Voluntary" Inter 14px/20px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · radius 8px · padding 0px 18px · shadow rgba(11, 11, 12, 0.05) 0px 1px 2px 0px
      span — 111×36 · "Involuntary" Inter 14px/20px 500 rgb(69, 69, 74) · radius 8px · padding 0px 18px
      span — 139×36 · "End of contract" Inter 14px/20px 500 rgb(69, 69, 74) · radius 8px · padding 0px 18px
  div.zesp — 480×28
  div — 480×68
    label — 480×18 · "Can be re-hired" Inter 13px/18px 500 rgb(11, 11, 12)
    span.zseg — 123×42 · bg rgb(243, 243, 245) · radius 10px · padding 3px · gap 2px
      span — 60×36 · "Yes" Inter 14px/20px 500 rgb(69, 69, 74) · radius 8px · padding 0px 18px
      span — 55×36 · "No" Inter 14px/20px 500 rgb(69, 69, 74) · radius 8px · padding 0px 18px
  div.zesp — 480×28
  div — 480×102
    label — 480×18 · "Reason" Inter 13px/18px 500 rgb(11, 11, 12)
    span.zvf.ta — 480×76 · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 8px · padding 9px 12px · gap 8px
      span.g — 454×0
  div.zeft — 480×36 · gap 8px
    span.g — 245×0
    button.btn.sec — 76×36 · "Cancel" Inter 14px/20px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 8px · padding 0px 14px · gap 8px
    button.btn.pri — 142×36 · "End employment" Inter 14px/20px 500 rgb(255, 255, 255) · bg rgb(110, 22, 48) · border 1px solid rgba(0, 0, 0, 0) · radius 8px · padding 0px 14px · gap 8px
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.ta{min-height:72px;border:1px solid var(--border-field);border-radius:var(--radius-control);padding:8px 12px;color:var(--text-tertiary)}
.f .ta{height:72px;align-items:flex-start;padding-top:8px}
.zvf{height:40px;border-radius:var(--radius-control);background:#fff;border:1px solid var(--border-field);padding:0 12px;display:flex;align-items:center;gap:8px;font:400 15px/22px var(--font-text);box-sizing:border-box;color:var(--text-primary)}
.zvf .g{flex:1}
.zvf>svg{color:var(--text-tertiary)}
.zvf.on{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-subtle)}
.zvf.add{color:var(--text-tertiary)}
.zvf .zsc{background:var(--surface-subtle);box-shadow:none}
.qe .zvf{width:100%}
.zvf.chg{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
.zvf.ta{height:auto;min-height:76px;align-items:flex-start;padding:9px 12px}
.zseg{display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:var(--surface-mist)}
.zseg span{display:inline-flex;align-items:center;height:32px;padding:0 18px;border-radius:8px;font:500 14px/20px var(--font-text);color:var(--text-secondary)}
.zseg span.on{background:#fff;color:var(--text-primary);box-shadow:var(--shadow-0)}
.ew{width:640px;background:#fff;border-radius:24px;box-shadow:var(--shadow-3);padding:40px;box-sizing:border-box}
.ew h3{margin:0 0 8px;font:600 22px/28px var(--font-heading)}
.ew p{margin:0 0 28px;font:400 14px/20px var(--font-text);color:var(--text-secondary)}
.ew .zegrid{display:grid;grid-template-columns:1fr 1fr;gap:20px 20px}
.ew label{display:block;font:500 13px/18px var(--font-text);margin-bottom:8px}
.ew .zvf{width:100%;height:44px;box-sizing:border-box}
.ew .zeft{display:flex;align-items:center;gap:8px;margin-top:36px}
.ew .zeft .g{flex:1}
.ew .btn{margin:0}
.ew .zesp{height:28px}
.ew .zseg span{height:36px}
```

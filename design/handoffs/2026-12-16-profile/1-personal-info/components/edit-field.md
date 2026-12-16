# edit-field

A field in edit mode: label (with the Wine star when required) and the white outlined field

Source: `screens/personal-info-sections/export/QA04-Edit.html` (picture `screens/personal-info-sections/images/QA04-Edit.png`). Crop at 2×: `components/edit-field@2x.png`.

## Computed (final values)

```
div.qe — 682×56 · gap 16px
  span — 210×22 · "Job" Inter 15px/22px 400 rgb(69, 69, 74) · gap 8px
    b — 8×22 · "*" Inter 15px/22px 600 rgb(110, 22, 48)
  div — 456×40
    span.zvf — 456×40 · "Product designer" Inter 15px/22px 400 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 8px · padding 0px 12px · gap 8px
      span.g — 276×0
      svg — 16×16 · icon rgb(107, 107, 112)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.zvf{height:40px;border-radius:var(--radius-control);background:#fff;border:1px solid var(--border-field);padding:0 12px;display:flex;align-items:center;gap:8px;font:400 15px/22px var(--font-text);box-sizing:border-box;color:var(--text-primary)}
.zvf .g{flex:1}
.zvf>svg{color:var(--text-tertiary)}
.zvf.on{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-subtle)}
.zvf.add{color:var(--text-tertiary)}
.zvf .zsc{background:var(--surface-subtle);box-shadow:none}
.qe{display:grid;grid-template-columns:210px 1fr;gap:16px;align-items:center;min-height:56px;font:400 15px/22px var(--font-text)}
.qe.top{align-items:start;padding:8px 0}
.qe.top>span:first-child{padding-top:9px}
.qe>span:first-child{color:var(--text-secondary);display:flex;align-items:center;gap:8px}
.qe .zvf{width:100%}
.qe .err{border-color:var(--danger)}
.zvf.chg{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
.zvf.ta{height:auto;min-height:76px;align-items:flex-start;padding:9px 12px}
.qe small.e{display:block;margin-top:6px;font:400 13px/18px var(--font-text);color:var(--danger-text)}
```

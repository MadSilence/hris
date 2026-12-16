# field-error

Save with a mistake: the field in red with the line under it

Source: `screens/personal-info-sections/export/QA08-Error.html` (picture `screens/personal-info-sections/images/QA08-Error.png`). Crop at 2×: `components/field-error@2x.png`.

## Computed (final values)

```
span.zvf.err — 456×40 · "kate.w@gmail" Inter 15px/22px 400 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(196, 43, 28) · radius 8px · padding 0px 12px · gap 8px
  span.g — 323×0
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.fl .row.err b{color:var(--text-primary)}
.inp.err{border-color:var(--danger)}
.inp.err{border-color:var(--danger)}
.cbx6 .cb.err{border-color:var(--danger);color:var(--danger-text)}
.zvf{height:40px;border-radius:var(--radius-control);background:#fff;border:1px solid var(--border-field);padding:0 12px;display:flex;align-items:center;gap:8px;font:400 15px/22px var(--font-text);box-sizing:border-box;color:var(--text-primary)}
.zvf .g{flex:1}
.zvf>svg{color:var(--text-tertiary)}
.zvf.on{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-subtle)}
.zvf.add{color:var(--text-tertiary)}
.zvf .zsc{background:var(--surface-subtle);box-shadow:none}
.qe .zvf{width:100%}
.qe .err{border-color:var(--danger)}
.zvf.chg{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
.zvf.ta{height:auto;min-height:76px;align-items:flex-start;padding:9px 12px}
```

# planned-strip

Planned employment strip on top of the card + Open

Source: `screens/personal-info-employment/export/QE3-Planned.html` (picture `screens/personal-info-employment/images/QE3-Planned.png`). Crop at 2×: `components/planned-strip@2x.png`.

## Computed (final values)

```
div.ep — 682×46 · border 1px solid rgb(234, 234, 236) · radius 14px · padding 12px 16px · gap 12px
  svg — 18×18 · icon rgb(69, 69, 74)
  div — 378×20 · "· Lead product designer · Lead · Remote" Inter 14px/20px 400 rgb(11, 11, 12)
    b — 110×17 · "From 1 Jan 2027" Inter 14px/20px 500 rgb(11, 11, 12)
  span.g — 180×0
  a — 36×20 · "Open" Inter 14px/20px 500 rgb(110, 22, 48)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.ep{display:flex;align-items:center;gap:12px;border:1px solid var(--border-divider);border-radius:14px;padding:12px 16px;margin:6px 0 12px;font:400 14px/20px var(--font-text)}
.ep b{font-weight:500}
.ep .g{flex:1}
.ep a{font-weight:500;color:var(--accent-text)}
.ep svg{color:var(--text-secondary)}
```

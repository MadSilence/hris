# changed-field

A changed field: under it "Was {old value} · Undo"

Source: `screens/personal-info-sections/export/QA05-Changed.html` (picture `screens/personal-info-sections/images/QA05-Changed.png`). Crop at 2×: `components/changed-field@2x.png`.

## Computed (final values)

```
div.zmw — 456×18 · gap 12px
  span — 135×18 · "Was" Inter 13px/18px 400 rgb(107, 107, 112)
    s — 105×16 · "Product designer" Inter 13px/18px 400 rgb(107, 107, 112)
  span — 51×18 · "Undo" Inter 13px/18px 500 rgb(69, 69, 74) · gap 4px
    svg — 14×14 · icon rgb(69, 69, 74)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.zmw{display:flex;align-items:center;gap:12px;margin-top:6px;font:400 13px/18px var(--font-text);color:var(--text-tertiary)}
.zmw s{text-decoration:line-through}
```

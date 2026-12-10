# chart-by

Show the chart by — button at the top right of the canvas

Source: `screens/org-chart/export/OC01-OpensFirstLevel.html`. Crop at 2×: `components/chart-by@2x.png`.

## Computed (final values)

```
div.arr — 118×40 · "People" Inter 14px/20px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px rgb(234, 234, 236) · radius 12px · padding 0px 12px · gap 8px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px
  svg.i16 — 16×16 · icon rgb(69, 69, 74)
  svg.i14 — 14×14 · icon rgb(107, 107, 112)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.arr{position:absolute;left:24px;top:24px;z-index:6;height:40px;box-sizing:border-box;padding:0 12px;display:flex;align-items:center;gap:8px;background:var(--surface-card);border:1px solid var(--border-divider);border-radius:12px;box-shadow:var(--shadow-1);font:500 14px/20px var(--font-text);color:var(--text-primary)}
.arr .i16{color:var(--text-secondary)}
.arr .i14{color:var(--text-tertiary)}
.arr.open{border-color:var(--border-field);box-shadow:var(--shadow-2)}
```

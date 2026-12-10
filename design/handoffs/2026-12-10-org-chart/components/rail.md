# rail

Tool rail: Find me (your avatar), Fit to screen, | Edit reporting lines

Source: `screens/org-chart/export/OC01-OpensFirstLevel.html`. Crop at 2×: `components/rail@2x.png`.

## Computed (final values)

```
nav.rail — 52×159 · bg rgb(255, 255, 255) · border 1px rgb(234, 234, 236) · radius 16px · padding 6px · gap 8px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px
  b — 40×40 · radius 8px
    span.av.t-ocean — 28×28 · "LN" Inter 10px/20px 600 rgb(20, 66, 107) · bg rgb(228, 235, 242) · radius 999px · grid 28px
  b — 40×40 · radius 8px
    svg.i20 — 20×20 · icon rgb(69, 69, 74)
  span.rsep — 30×1 · bg rgb(234, 234, 236)
  b — 40×40 · radius 8px
    svg.i20 — 20×20 · icon rgb(69, 69, 74)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.rail{position:absolute;left:24px;top:var(--rt,24px);width:52px;box-sizing:border-box;padding:6px;background:var(--surface-card);border:1px solid var(--border-divider);border-radius:var(--radius-card);box-shadow:var(--shadow-1);display:flex;flex-direction:column;gap:8px;z-index:6}
.rail .rsep{height:1px;background:var(--border-divider);margin:0 4px}
.rail b{width:40px;height:40px;border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--text-secondary)}
.rail b.on{background:var(--surface-mist);color:var(--text-primary)}
.rail .i20{width:20px;height:20px}
.ap .i20{width:20px;height:20px;flex:none}
```

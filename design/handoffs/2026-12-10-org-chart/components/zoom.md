# zoom

Zoom: − 100% + (as the Automations editor)

Source: `screens/org-chart/export/OC01-OpensFirstLevel.html`. Crop at 2×: `components/zoom@2x.png`.

## Computed (final values)

```
div.zoom — 130×42 · bg rgb(255, 255, 255) · border 1px rgb(234, 234, 236) · radius 12px · padding 4px · gap 4px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px
  b — 32×32 · radius 8px
    svg.i16 — 16×16 · icon rgb(69, 69, 74)
  span — 48×32 · "100%" Inter 12px/16px 400 rgb(69, 69, 74)
  b — 32×32 · radius 8px
    svg.i16 — 16×16 · icon rgb(69, 69, 74)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.zoom{position:absolute;right:24px;bottom:24px;z-index:6;display:flex;gap:4px;background:var(--surface-card);border:1px solid var(--border-divider);border-radius:12px;padding:4px;box-shadow:var(--shadow-2)}
.zoom b{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--text-secondary)}
.zoom span{width:48px;display:flex;align-items:center;justify-content:center;font:400 12px/16px var(--font-text);color:var(--text-secondary);font-variant-numeric:tabular-nums}
```

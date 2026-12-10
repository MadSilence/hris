# tabs

People | Org chart — the pill-track tabs (Org chart picked)

Source: `screens/org-chart/export/OC01-OpensFirstLevel.html`. Crop at 2×: `components/tabs@2x.png`.

## Computed (final values)

```
span.orgtabs — 213×36 · bg rgb(243, 243, 245) · radius 999px · padding 4px · gap 4px
  span — 92×28 · "People" Inter 14px/20px 500 rgb(107, 107, 112) · radius 999px · padding 0px 12px · gap 6px
    svg.i16 — 16×16 · icon rgb(107, 107, 112)
  span.on — 109×28 · "Org chart" Inter 14px/20px 500 rgb(110, 22, 48) · bg color(srgb 0.914706 0.862941 0.878235) · radius 999px · padding 0px 12px · gap 6px
    svg.i16 — 16×16 · icon rgb(110, 22, 48)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.orgtabs{display:inline-flex;gap:4px;padding:4px;border-radius:999px;background:var(--surface-mist)}
.orgtabs span{height:28px;display:flex;align-items:center;gap:6px;padding:0 12px;border-radius:999px;font:500 14px/20px var(--font-text);color:var(--text-tertiary)}
.orgtabs span.on{background:var(--accent-muted);color:var(--accent-text)}
.orgtabs span .i16{color:inherit}
```

# fold

Fold pill under a manager: count + chevron (closed) / chevron up (open)

Source: `screens/org-chart/export/OC01-OpensFirstLevel.html`. Crop at 2×: `components/fold@2x.png`.

## Computed (final values)

```
span.fold.op — 24×24 · bg rgb(255, 255, 255) · border 1px rgb(180, 180, 186) · radius 999px · padding 0px 4px · gap 2px · shadow rgba(11, 11, 12, 0.05) 0px 1px 2px 0px
  svg.i14 — 14×14 · icon rgb(69, 69, 74)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.fold{display:flex;align-items:center;gap:12px;padding:12px 16px;border:1px solid var(--border-divider);border-radius:var(--radius-card);box-shadow:var(--shadow-0)}
.fold .tile{width:40px;height:40px;border-radius:var(--radius-control);background:var(--surface-subtle);display:grid;place-items:center;color:var(--text-secondary)}
.fold b{display:block;font:500 14px/20px var(--font-text)}
.fold span{font:var(--type-hint);color:var(--text-tertiary)}
.fold .i16.more{margin-left:auto;color:var(--text-tertiary)}
.vtabs .vt .dots.op{background:var(--gray-200,#E2E2E5)}
.fold{position:absolute;left:50%;bottom:-12px;transform:translateX(-50%);height:24px;min-width:24px;box-sizing:border-box;padding:0 8px;border-radius:999px;background:var(--surface-card);border:1px solid var(--border-strong);display:flex;align-items:center;justify-content:center;gap:2px;font:600 12px/16px var(--font-text);color:var(--text-secondary);z-index:2}
.fold .i14{color:var(--text-secondary)}
.fold.op{padding:0 4px}
```

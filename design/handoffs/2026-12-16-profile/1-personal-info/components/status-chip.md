# status-chip

Probation status chip (set by noddo)

Source: `screens/personal-info-sections/export/QA01-Opens.html` (picture `screens/personal-info-sections/images/QA01-Opens.png`). Crop at 2×: `components/status-chip@2x.png`.

## Computed (final values)

```
span.piok — 56×24 · "Active" Inter 12px/16px 500 rgb(19, 92, 58) · bg rgb(230, 244, 236) · radius 999px · padding 0px 10px · gap 6px
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.piok{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:999px;background:var(--status-approved-bg);color:var(--status-approved-text);font:500 12px/16px var(--font-text)}
```

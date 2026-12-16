# toast

Toast bottom left, 24 from the sidebar and the bottom, no period

Source: `screens/personal-info-sections/export/QA10-Saved.html` (picture `screens/personal-info-sections/images/QA10-Saved.png`). Crop at 2×: `components/toast@2x.png`.

## Computed (final values)

```
div.toast — 166×46 · bg rgb(255, 255, 255) · border 1px solid rgb(234, 234, 236) · radius 10px · padding 12px 16px · gap 12px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px
  svg — 18×18 · icon rgb(30, 122, 79)
  span — 102×20 · "Changes saved" Inter 14px/20px 400 rgb(11, 11, 12)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.toast{position:absolute;z-index:6;display:flex;align-items:center;gap:12px;padding:12px 16px;background:var(--surface-overlay);border:1px solid var(--border-divider);border-radius:var(--radius-popover);box-shadow:var(--shadow-2)}
.toast .ok{color:var(--status-approved-icon)}
.toast .act{color:var(--accent-text);font-weight:500;margin-left:12px}
```

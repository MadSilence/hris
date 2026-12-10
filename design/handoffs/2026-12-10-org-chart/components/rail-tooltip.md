# rail-tooltip

Tool tooltip (title + line)

Source: `screens/org-chart/export/OC33-EditMode.html`. Crop at 2×: `components/rail-tooltip@2x.png`.

## Computed (final values)

```
div.rtip — 240×68 · bg rgb(255, 255, 255) · border 1px rgb(234, 234, 236) · radius 10px · padding 8px 12px · gap 2px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px
  b — 214×16 · "Edit reporting lines" Inter 12px/16px 500 rgb(11, 11, 12)
  span — 214×32 · "Drag people to change who they report to." Inter 12px/16px 400 rgb(69, 69, 74)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.rtip{position:absolute;left:84px;z-index:7;max-width:240px;box-sizing:border-box;background:var(--surface-overlay);border:1px solid var(--border-divider);border-radius:10px;box-shadow:var(--shadow-2);padding:8px 12px;display:flex;flex-direction:column;gap:2px;font:400 12px/16px var(--font-text)}
.rtip b{font-weight:500;color:var(--text-primary)}
.rtip span{color:var(--text-secondary)}
```

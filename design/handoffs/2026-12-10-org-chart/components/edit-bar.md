# edit-bar

Edit mode bar: Editing reporting lines · line · Done

Source: `screens/org-chart/export/OC33-EditMode.html`. Crop at 2×: `components/edit-bar@2x.png`.

## Computed (final values)

```
div.ebar — 545×48 · bg rgb(255, 255, 255) · border 1px rgb(234, 234, 236) · radius 14px · padding 0px 8px 0px 16px · gap 12px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px
  span.ed — 16×16
    svg.i16 — 16×16 · icon rgb(110, 22, 48)
  span — 414×20 · "Drag a person onto their new manager." Inter 14px/20px 400 rgb(69, 69, 74)
    b — 148×17 · "Editing reporting lines" Inter 14px/20px 600 rgb(11, 11, 12)
  button.btn.pri — 65×32 · "Done" Inter 14px/20px 500 rgb(255, 255, 255) · bg rgb(110, 22, 48) · border 1px rgba(0, 0, 0, 0) · radius 8px · padding 0px 14px · gap 8px
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.ebar{position:absolute;left:50%;top:24px;transform:translateX(-50%);z-index:6;display:flex;align-items:center;gap:12px;height:48px;padding:0 8px 0 16px;box-sizing:border-box;background:var(--surface-card);border:1px solid var(--border-divider);border-radius:14px;box-shadow:var(--shadow-2);font:400 14px/20px var(--font-text);color:var(--text-secondary);white-space:nowrap}
.ebar b{font-weight:600;color:var(--text-primary);margin-right:4px}
.ebar .ed{color:var(--accent);display:flex}
```

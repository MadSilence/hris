# bank-hidden

Bank details: the eye in the section header (everything as dots until pressed)

Source: `screens/personal-info-sections/export/QB05-Bank.html` (picture `screens/personal-info-sections/images/QB05-Bank.png`). Crop at 2×: `components/bank-hidden@2x.png`.

## Computed (final values)

```
span.zeye — 36×36 · bg rgb(255, 255, 255) · radius 12px · shadow rgba(11, 11, 12, 0.05) 0px 1px 2px 0px
  svg — 18×18 · icon rgb(69, 69, 74)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.zeye{margin-left:auto;width:36px;height:36px;border-radius:12px;display:grid;place-items:center;color:var(--text-secondary);background:#fff;box-shadow:var(--shadow-0)}
```

# only-you

Only you: title, line, Add person

Source: `screens/org-chart/export/OC15-OnlyYou.html`. Crop at 2×: `components/only-you@2x.png`.

## Computed (final values)

```
div.oc-empty — 1470×982 · padding 340px 0px 0px · gap 8px
  h3 — 178×24 · "No one else here yet" Inter 18px/24px 600 rgb(11, 11, 12)
  p — 397×20 · "Add people and set their managers — the chart draws itself." Inter 14px/20px 400 rgb(69, 69, 74)
  button.btn.pri — 132×36 · "Add person" Inter 14px/20px 500 rgb(255, 255, 255) · bg rgb(110, 22, 48) · border 1px rgba(0, 0, 0, 0) · radius 8px · padding 0px 14px · gap 8px
    svg.i16 — 16×16 · icon rgb(255, 255, 255)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.oc-empty{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:8px;font-family:var(--font-text)}
.oc-empty .ill{color:var(--accent)}
.oc-empty .ill svg{width:240px;height:150px}
.oc-empty h3{margin:12px 0 0;font:600 18px/24px var(--font-text);color:var(--text-primary)}
.oc-empty p{margin:0;font:400 14px/20px var(--font-text);color:var(--text-secondary)}
.oc-empty .btn{margin-top:12px}
```

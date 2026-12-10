# minimap

Minimap above the zoom when zoomed in; accent frame = what is on screen

Source: `screens/org-chart/export/OC32-ZoomedIn.html`. Crop at 2×: `components/minimap@2x.png`.

## Computed (final values)

```
div.mmap — 208×128 · bg rgb(255, 255, 255) · border 1px rgb(234, 234, 236) · radius 12px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  i — 17×8 · bg rgb(218, 218, 223) · radius 2px
  b — 69×46 · bg color(srgb 0.431373 0.0862745 0.188235 / 0.06) · border 1px rgb(110, 22, 48) · radius 4px
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.mmap{position:absolute;right:24px;bottom:76px;z-index:6;box-sizing:border-box;background:var(--surface-card);border:1px solid var(--border-divider);border-radius:12px;box-shadow:var(--shadow-2);overflow:hidden}
.mmap i{position:absolute;border-radius:2px;background:var(--gray-200)}
.mmap b{position:absolute;border:1.5px solid var(--accent);border-radius:4px;background:color-mix(in srgb,var(--accent) 6%,transparent)}
```

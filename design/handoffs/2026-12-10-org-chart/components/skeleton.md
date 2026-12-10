# skeleton

Loading card

Source: `screens/org-chart/export/OC14-Loading.html`. Crop at 2×: `components/skeleton@2x.png`.

## Computed (final values)

```
div.sk — 240×120 · bg rgb(255, 255, 255) · border 1px rgb(234, 234, 236) · radius 16px · padding 16px
  div — 206×20 · gap 8px
    i — 20×20 · bg rgb(243, 243, 245) · radius 999px
    i — 93×8 · bg rgb(243, 243, 245) · radius 999px
  i — 144×14 · bg rgb(243, 243, 245) · radius 999px
  i — 103×8 · bg rgb(243, 243, 245) · radius 999px
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.sk{display:block;height:10px;border-radius:999px;background:var(--surface-mist)}
.dkf .sk{display:inline-flex;align-items:center;gap:4px;font-size:13px;color:var(--text-secondary)}
.sk{position:absolute;width:240px;height:120px;box-sizing:border-box;background:var(--surface-card);border:1px solid var(--border-divider);border-radius:var(--radius-card);padding:16px;display:flex;flex-direction:column}
.sk i{display:block;border-radius:999px;background:var(--surface-mist)}
```

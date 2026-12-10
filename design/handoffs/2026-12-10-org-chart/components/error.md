# error

Couldn’t load — on white, something-broke

Source: `screens/org-chart/export/OC16-Error.html`. Crop at 2×: `components/error@2x.png`.

## Computed (final values)

```
div.oc-empty — 1470×982 · gap 8px
  div.ill — 240×156
    svg — 240×150 · icon rgb(110, 22, 48)
  h3 — 262×24 · "We couldn’t load the org chart" Inter 18px/24px 600 rgb(11, 11, 12)
  p — 253×20 · "Nothing is lost. Try again in a moment." Inter 14px/20px 400 rgb(69, 69, 74)
  button.btn.sec — 92×36 · "Try again" Inter 14px/20px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px rgb(218, 218, 223) · radius 8px · padding 0px 14px · gap 8px
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.empty .ill{width:200px;color:var(--accent)}
.empty .ill svg{width:200px;height:125px}
.c-empty .ill{width:96px;color:var(--accent)}
.c-empty .ill.m{width:200px}
.c-empty .ill svg{width:100%;height:auto;display:block}
.q-np .ill{width:96px;color:var(--accent)}
.q-np .ill svg{width:100%;height:auto;display:block}
.rf-none .ill{width:72px;color:var(--accent)}
.rf-none .ill svg{width:100%;height:auto;display:block}
.rf-none .ill{width:128px}
.rf-none .ill{width:160px}
.c-empty .ill{width:200px;color:var(--accent)}
.c-empty .ill svg{width:100%;height:auto;display:block}
.oc-empty{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:8px;font-family:var(--font-text)}
.oc-empty .ill{color:var(--accent)}
.oc-empty .ill svg{width:240px;height:150px}
.oc-empty h3{margin:12px 0 0;font:600 18px/24px var(--font-text);color:var(--text-primary)}
.oc-empty p{margin:0;font:400 14px/20px var(--font-text);color:var(--text-secondary)}
.oc-empty .btn{margin-top:12px}
```

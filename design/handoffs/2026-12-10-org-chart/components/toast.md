# toast

Toast “Manager changed” — white, bottom left, green tick

Source: `screens/org-chart/export/OC12-Dropped.html`. Crop at 2×: `components/toast@2x.png`.

## Computed (final values)

```
div.oc-toast — 182×44 · "Manager changed" Inter 14px/20px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px rgb(234, 234, 236) · radius 10px · padding 0px 16px 0px 12px · gap 10px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px
  span.tk — 20×20 · bg rgb(30, 122, 79) · radius 999px · grid 20px
    svg.i16 — 12×12 · icon rgb(255, 255, 255)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.rc-ring .tk{stroke:#DADADF}
.rc-lg .tk{background:#DADADF}
.rp-ring .tk{stroke:#DADADF}
.oc-toast{position:absolute;z-index:9;left:24px;bottom:24px;display:flex;align-items:center;gap:10px;height:44px;padding:0 16px 0 12px;border-radius:10px;background:var(--surface-overlay);border:1px solid var(--border-divider);color:var(--text-primary);font:500 14px/20px var(--font-text);box-shadow:var(--shadow-2)}
.oc-toast .tk{width:20px;height:20px;border-radius:999px;background:#1E7A4F;color:#fff;display:grid;place-items:center}
.oc-toast .tk .i16{width:12px;height:12px}
```

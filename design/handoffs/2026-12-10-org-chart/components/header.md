# header

Title + Download (icon only) + Add person, on white

Source: `screens/org-chart/export/OC01-OpensFirstLevel.html`. Crop at 2×: `components/header@2x.png`.

## Computed (final values)

```
div.k-top — 1470×64 · padding 28px 32px 0px · gap 12px
  div.dsh — 143×32
    h1 — 143×32 · "Organization" Inter Tight 24px/32px 600 rgb(11, 11, 12)
  span.grow — 1056×0
  span — 40×36
    button.btn.sec.ico — 40×36 · bg rgb(255, 255, 255) · border 1px rgb(218, 218, 223) · radius 8px · gap 8px
      svg.i16 — 16×16 · icon rgb(11, 11, 12)
  button.btn.pri — 132×36 · "Add person" Inter 14px/20px 500 rgb(255, 255, 255) · bg rgb(110, 22, 48) · border 1px rgba(0, 0, 0, 0) · radius 8px · padding 0px 14px · gap 8px
    svg.i16 — 16×16 · icon rgb(255, 255, 255)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.btn.ico{width:36px;padding:0;justify-content:center}
.btn.ico.sm{width:32px}
.dsh{margin-bottom:20px}
.dsh h1{margin:0;font:var(--type-page);letter-spacing:var(--type-page-tracking)}
.dsh p{margin:4px 0 0;color:var(--text-secondary)}
.k-top{display:flex;align-items:center;gap:12px;padding:28px 32px 0}
.k-top h1{margin:0;font:var(--type-page);letter-spacing:var(--type-page-tracking)}
.k-top .grow{flex:1}
.tq-h .btn.ico{color:var(--text-tertiary)}
.pl-top .dsh{margin:0}
.v2-top .dsh{margin:0;flex:1}
.btn.sec.ico.hovr{background:var(--surface-mist)}
.k-main>.k-top,.k-main>.oc-tabs{position:relative;z-index:7}
.k-top .seg{margin-right:4px}
.pc-card .ft .btn.ico,.pc-strip .btn.ico{width:40px;padding:0;justify-content:center}
```

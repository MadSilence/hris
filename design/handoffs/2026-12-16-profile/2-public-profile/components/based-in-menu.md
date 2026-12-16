# based-in-menu

Based in: cities with the country, "Nomad" always last under a divider

Source: `screens/public-profile-edit/export/UZ1-BasedInMenu.html` (picture `screens/public-profile-edit/images/UZ1-BasedInMenu.png`). Crop at 2×: `components/based-in-menu@2x.png`.

## Computed (final values)

```
div.ke-menu — 300×151 · bg rgb(255, 255, 255) · border 1px solid rgb(234, 234, 236) · radius 10px · padding 4px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px
  div.ke-mi.h — 290×32 · "Vilnius" Inter 14px/20px 400 rgb(11, 11, 12) · bg color(srgb 0.965882 0.945176 0.951294) · radius 8px · padding 0px 10px · gap 10px
    em — 56×20 · "Lithuania" Inter 13px/20px 400 rgb(107, 107, 112)
  div.ke-mi — 290×32 · "Villach" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 0px 10px · gap 10px
    em — 43×20 · "Austria" Inter 13px/20px 400 rgb(107, 107, 112)
  div.ke-mi — 290×32 · "Vila Nova de Gaia" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 0px 10px · gap 10px
    em — 52×20 · "Portugal" Inter 13px/20px 400 rgb(107, 107, 112)
  div — 282×1 · bg rgb(234, 234, 236)
  div.ke-mi — 290×32 · "Nomad" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 0px 10px · gap 10px
    svg — 16×16 · icon rgb(107, 107, 112)
    em — 89×20 · "No fixed place" Inter 13px/20px 400 rgb(107, 107, 112)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.tr.h{min-height:36px;border-top:0;font:var(--type-column);color:var(--text-tertiary)}
.r.h{min-height:40px;border-top:0;font:var(--type-column);color:var(--text-tertiary)}
.cd .pg i.h{height:8px;width:70%;background:var(--border-field)}
.page i.h{height:12px;width:60%;background:var(--border-field);margin-bottom:12px}
.tbl2 .r.h{border-bottom:1px solid var(--border-divider)}
.tbl2 .r.h + .r{border-top:0}
.rr.h{min-height:34px;border-top:0;font:var(--type-column);color:var(--text-tertiary)}
.frg circle.h{stroke:var(--accent)}
.at-ls td.h{color:var(--text-primary);font-weight:600;width:90px}
.at-ls tr.atph td.h,.at-ls tr.atph td.n{color:var(--accent-text)}
.at-trk .h{display:flex;align-items:baseline;justify-content:space-between;font:600 15px/20px var(--font-heading);font-variant-numeric:tabular-nums}
.at-trk .h small{font:500 12px/16px var(--font-text);color:var(--accent-text)}
.ke-menu{position:absolute;left:0;right:0;top:70px;background:#fff;border:1px solid var(--border-divider);border-radius:var(--radius-popover);box-shadow:var(--shadow-2);padding:4px;z-index:6}
.ke-mi{display:flex;align-items:center;gap:10px;height:32px;padding:0 10px;border-radius:var(--radius-control);font:400 14px/20px var(--font-text)}
.ke-mi.h{background:var(--accent-subtle)}
.ke-mi em{font-style:normal;color:var(--text-tertiary);margin-left:auto;font-size:13px}
```

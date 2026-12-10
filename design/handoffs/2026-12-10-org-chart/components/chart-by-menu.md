# chart-by-menu

Show the chart by — menu: People, Departments, Teams (picked = tick)

Source: `screens/org-chart/export/OC23-ChartBy.html`. Crop at 2×: `components/chart-by-menu@2x.png`.

## Computed (final values)

```
div.oc-menu — 220×132 · bg rgb(255, 255, 255) · border 1px rgb(234, 234, 236) · radius 10px · padding 4px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px
  div — 210×26 · "Show the chart by" Inter 12px/16px 500 rgb(107, 107, 112) · padding 6px 8px 4px
  div.mi.hv — 210×32 · "People" Inter 14px/20px 400 rgb(11, 11, 12) · bg color(srgb 0.965882 0.945176 0.951294) · radius 8px · padding 0px 8px · gap 10px
    svg.i16 — 16×16 · icon rgb(69, 69, 74)
    span.grow — 86×0
    svg.i16 — 16×16 · icon rgb(110, 22, 48)
  div.mi — 210×32 · "Departments" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 0px 8px · gap 10px
    svg.i16 — 16×16 · icon rgb(69, 69, 74)
    span.grow — 73×0
  div.mi — 210×32 · "Teams" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 0px 8px · gap 10px
    svg.i16 — 16×16 · icon rgb(69, 69, 74)
    span.grow — 114×0
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.mi{display:flex;align-items:center;gap:10px;height:32px;padding:0 10px;border-radius:var(--radius-control);color:var(--text-primary);white-space:nowrap}
.mi .i16{color:var(--text-tertiary)}
.mi.hl{background:var(--accent-subtle);color:var(--accent-text)}
.mi.hl .i16{color:var(--accent-text)}
.mi .end{margin-left:auto;color:var(--text-tertiary);display:inline-flex}
.mi.red{color:var(--danger-text)}
.mi.red .i16{color:var(--danger)}
.mi .ck{margin-left:auto;color:var(--accent-text)}
.mi .sub{font:var(--type-hint);color:var(--text-tertiary)}
.selbar .gb.hv{background:var(--surface-card)}
.t1.hv{background:var(--surface-mist)}
.selbar2 .gb.hv{background:var(--surface-card)}
.selbar2 .gb.hv{background:var(--surface-row-hover)}
.mi.dis{color:var(--text-disabled)}
.mi.dis .i16{color:var(--text-disabled)}
.menu .mi .cbx{flex:none}
.bar.hv{box-shadow:0 0 0 2px var(--surface-page),0 0 0 3.5px var(--text-primary)}
.k-hd.mi{height:68px}
.k-hd.mi .k-mlab{top:6px;background:var(--surface-page);padding:0 8px 0 6px;font-size:14px;line-height:20px}
.k-hd.mi .k-dn{padding-bottom:6px}
.bar.hv{box-shadow:0 0 0 2px var(--surface-page),0 2px 8px rgba(11,11,12,.14)!important;filter:saturate(1.15) brightness(.97)}
.pop .mi{font:400 14px/20px var(--font-text)}
.pop .mi .cnt2{margin-left:auto;color:var(--text-tertiary);font:400 13px/18px var(--font-text)}
.pop .mi .two{display:flex;flex-direction:column;line-height:16px}
.pop .mi .two small{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.pop .mi.tall{height:44px}
.pop .mi .hd{color:var(--text-tertiary);display:inline-flex}
.pop .mi.pin{color:var(--text-primary)}
.pop .mi.pin .lk{margin-left:auto;color:var(--text-tertiary);display:inline-flex}
.pop .mi .cbx{flex:none}
.v2-r.h>span.hv{color:var(--text-secondary)}
.v2-r.h>span.hv .srt{color:var(--text-tertiary)}
.oc-menu .mi .i16:last-child{color:var(--accent)}
.oc-alt .mi{display:flex;align-items:center;gap:10px;height:32px;padding:0 8px;border-radius:8px;font:400 14px/20px var(--font-text);color:var(--text-primary)}
.oc-alt .mi .i16{color:var(--text-secondary)}
.oc-menu{position:absolute;z-index:9;width:240px;box-sizing:border-box;background:var(--surface-overlay);border:1px solid var(--border-divider);border-radius:10px;box-shadow:var(--shadow-2);padding:4px;font:400 14px/20px var(--font-text)}
.oc-menu .mi{display:flex;align-items:center;gap:10px;height:32px;padding:0 8px;border-radius:8px;color:var(--text-primary)}
.oc-menu .mi .i16{color:var(--text-secondary)}
.oc-menu .mi.hv{background:var(--accent-subtle)}
.oc-menu .hr{height:1px;background:var(--border-divider);margin:4px 0}
```

# dept-open

Picked department: lead, part of, inside, first 5 people, See all, Open in People

Source: `screens/org-chart/export/OC25-DepartmentPicked.html`. Crop at 2×: `components/dept-open@2x.png`.

## Computed (final values)

```
div.pc-card.usel — 340×490 · bg rgb(255, 255, 255) · border 1px rgb(110, 22, 48) · radius 16px · padding 16px · gap 14px · shadow color(srgb 0.431373 0.0862745 0.188235 / 0.2) 0px 0px 18px 2px, color(srgb 0.431373 0.0862745 0.188235 / 0.16) 0px 8px 32px 0px
  span.x — 32×32 · radius 8px · grid 32px
    svg.i16 — 16×16 · icon rgb(107, 107, 112)
  div.hh — 306×48 · gap 12px
    span.av — 48×48 · bg rgb(243, 243, 245) · radius 12px · grid 48px
      svg.i20 — 20×20 · icon rgb(69, 69, 74)
    div — 154×44
      div.hn — 154×24 · "Engineering" Inter 16px/24px 600 rgb(11, 11, 12)
      div.hj — 154×20 · "Department · 14 people" Inter 14px/20px 400 rgb(69, 69, 74)
  div.rows — 306×113 · border 1px rgb(234, 234, 236) · padding 12px 0px 0px · gap 2px
    div.rw — 306×32 · gap 10px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
      span.k — 88×20 · "Lead" Inter 14px/20px 400 rgb(69, 69, 74)
      span.v — 182×20 · gap 8px
        span.av.t-teal — 20×20 · "JS" Inter 8px/20px 600 rgb(10, 76, 81) · bg rgb(226, 237, 238) · radius 999px · grid 20px
        span — 74×20 · "John Smith" Inter 14px/20px 400 rgb(11, 11, 12)
    div.rw — 306×32 · gap 10px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
      span.k — 88×20 · "Part of" Inter 14px/20px 400 rgb(69, 69, 74)
      span.v — 182×20 · "Acme" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
    div.rw — 306×32 · gap 10px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
      span.k — 88×20 · "Inside" Inter 14px/20px 400 rgb(69, 69, 74)
      span.v — 182×20 · "Data, Quality" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
  div.rows — 306×225 · border 1px rgb(234, 234, 236) · padding 12px 0px 0px · gap 0px
    div — 306×20 · "People" Inter 12px/16px 500 rgb(107, 107, 112) · padding 0px 0px 4px
    div.rw — 306×32 · gap 10px
      span.av.t-teal — 24×24 · "JS" Inter 9px/20px 600 rgb(10, 76, 81) · bg rgb(226, 237, 238) · radius 999px · grid 24px
      span.v — 272×20 · "John Smith" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
        span — 135×20 · "Head of engineering" Inter 14px/20px 400 rgb(107, 107, 112)
    div.rw — 306×32 · gap 10px
      span.av.t-teal — 24×24 · "AC" Inter 9px/20px 600 rgb(10, 76, 81) · bg rgb(226, 237, 238) · radius 999px · grid 24px
      span.v — 272×20 · "Adam Clark" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
        span — 120×20 · "Backend engineer" Inter 14px/20px 400 rgb(107, 107, 112)
    div.rw — 306×32 · gap 10px
      span.av.t-plum — 24×24 · "JT" Inter 9px/20px 600 rgb(68, 31, 86) · bg rgb(236, 230, 239) · radius 999px · grid 24px
      span.v — 272×20 · "Jack Turner" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
        span — 121×20 · "Frontend engineer" Inter 14px/20px 400 rgb(107, 107, 112)
    div.rw — 306×32 · gap 10px
      span.av.t-bronze — 24×24 · "OK" Inter 9px/20px 600 rgb(88, 60, 12) · bg rgb(239, 234, 226) · radius 999px · grid 24px
      span.v — 272×20 · "Oliver King" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
        span — 115×20 · "DevOps engineer" Inter 14px/20px 400 rgb(107, 107, 112)
    div.rw — 306×32 · gap 10px
      span.av.t-plum — 24×24 · "PG" Inter 9px/20px 600 rgb(68, 31, 86) · bg rgb(236, 230, 239) · radius 999px · grid 24px
      span.v — 272×20 · "Peter Green" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
        span — 107×20 · "Mobile engineer" Inter 14px/20px 400 rgb(107, 107, 112)
    div.rw — 306×32 · gap 10px
      a — 63×20 · "See all 14" Inter 14px/20px 500 rgb(110, 22, 48)
  div.ft — 306×28 · radius 8px · gap 8px
    span.grow — 143×0
    button.btn.sec — 155×36 · "Open in People" Inter 14px/20px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px rgb(218, 218, 223) · radius 8px · padding 0px 14px · gap 8px
      svg.i16 — 16×16 · icon rgb(11, 11, 12)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.ft{width:28px;height:28px;border-radius:var(--radius-control);display:grid;place-items:center;flex:none}
.ft .i{width:18px;height:18px}
.ft.pdf{background:var(--tag-berry-bg);color:var(--tag-berry-bar)}
.ft.img{background:var(--tag-ocean-bg);color:var(--tag-ocean-bar)}
.ft.doc{background:var(--tag-indigo-bg);color:var(--tag-indigo-bar)}
.ft.xls{background:var(--tag-teal-bg);color:var(--tag-teal-bar)}
.ft.zip{background:var(--tag-bronze-bg);color:var(--tag-bronze-bar)}
.ft.fld{background:var(--surface-mist);color:var(--text-secondary)}
.t1 .k{color:var(--text-tertiary);font-weight:400;font-size:13px}
.fc .k{color:var(--text-tertiary);font-weight:400}
.ft.sm{width:24px;height:24px;border-radius:6px}
.ft.sm .i{width:16px;height:16px}
.crumbs .k{font:var(--type-body);color:var(--text-tertiary);margin-left:4px}
.mvl .it .k{color:var(--text-tertiary);font:var(--type-hint)}
.dp .ft{display:flex;justify-content:space-between;border-top:1px solid var(--border-divider);margin-top:8px;padding-top:8px}
.dp .ft span{font:500 13px/18px var(--font-text);color:var(--accent-text);padding:4px 6px}
.pvh>.ft{margin-top:2px}
.ft.rqt{background:var(--accent-subtle);color:var(--accent-text)}
.c-hd .hn{font:400 11px/14px var(--font-text);color:var(--text-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;display:flex;align-items:center;gap:4px}
.c-hw .hn{margin-left:auto;display:inline-flex;align-items:center;gap:4px;min-width:0;font:500 12px/16px var(--font-text);color:var(--text-secondary);background:var(--surface-card);border:1px solid var(--border-divider);border-radius:999px;padding:2px 8px}
.c-hw .hn .i14{flex:none;color:var(--text-tertiary)}
.c-hw .hn .tx{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.c-pop .rows{display:flex;flex-direction:column;gap:8px}
.c-pop .rw{display:flex;align-items:center;gap:10px;font:400 14px/20px var(--font-text);color:var(--text-primary)}
.c-pop .rw .i16{color:var(--text-tertiary);flex:none}
.c-pop .rw .mut{color:var(--text-tertiary);margin-left:auto;font-size:13px}
.c-pop .ft{display:flex;align-items:center;gap:8px;border-top:1px solid var(--border-divider);margin:0 -16px -4px;padding:12px 16px 0}
.c-pop .ft .grow{flex:1}
.pf-c.hol .hn{color:var(--text-secondary);min-width:0}
.pf-c.hol .hn .i14{color:var(--text-tertiary);flex:none}
.pf-c .hn .tx{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-c .hn{font:500 12px/16px var(--font-text);color:var(--text-secondary);display:flex;align-items:center;gap:4px}
.pf-c .hn .i14{color:var(--text-tertiary)}
.pf-bal .r .v{display:flex;flex-direction:column;align-items:flex-end}
.pf-bal .r .v b{font:600 18px/24px var(--font-heading)}
.pf-bal .r .v span{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.pf-bal .r .v.nl b{font:500 14px/20px var(--font-text);color:var(--text-secondary)}
.c-hw.hol .hn{margin-left:0;flex-basis:100%;background:none;border:none;padding:0;max-width:100%;box-sizing:border-box}
.mv .bl .r .v{font:600 16px/22px var(--font-heading)}
.mv .bl .r .v small{font:400 12px/16px var(--font-text);color:var(--text-tertiary);margin-left:4px}
.mv .bl .r .v.nl{font:500 13px/18px var(--font-text);color:var(--text-secondary)}
.k-dn.wk7 .hn{display:flex;align-items:center;gap:4px;min-width:0;font:500 12px/16px var(--font-text);color:var(--text-secondary)}
.k-dn.wk7 .hn .i14{flex:none;color:var(--text-tertiary)}
.k-dn.wk7 .hn .tx{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.k-dn.wk7.hol .ln,.k-dn.wk7.hol .hn{background:var(--surface-page);align-self:flex-start;border-radius:6px;padding:0 4px;margin-left:-4px}
.k-dn.wk7 .hn{justify-content:center;max-width:100%}
.k-dn.wk7.hol .ln,.k-dn.wk7.hol .hn{align-self:center;margin-left:0}
.hvs .c .hh{padding:14px 18px;display:flex;align-items:baseline;gap:10px;border-bottom:1px solid var(--border-divider)}
.hvs .c .hh b{font:600 16px/22px var(--font-heading)}
.hvs .c .hh span{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.cvg .cc .hh b{display:block;font:600 16px/22px var(--font-heading)}
.cvg .cc .hh span{font:400 13px/18px var(--font-text);color:var(--text-tertiary)}
.cvg .cc .hh{min-height:44px}
.cvs .cvg .cc .hh{height:44px;display:block}
.q-c .hn{font:500 12px/16px var(--font-text);color:var(--accent-text);min-width:0;margin-top:6px}
.q-c .hn .tx{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.q-bal .r .v{display:flex;flex-direction:column;align-items:flex-end}
.q-bal .r .v b{font:600 18px/26px var(--font-heading)}
.q-bal .r .v span{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.q-bal .r .v.nl b{font:500 14px/20px var(--font-text);color:var(--text-secondary)}
.q-bal .r .v b{font:600 24px/28px var(--font-heading);letter-spacing:-.01em}
.q-g .k{font:400 13px/18px var(--font-text);color:var(--text-tertiary)}
.q-g .v{font:500 14px/20px var(--font-text);color:var(--text-primary);white-space:nowrap}
.q-line .k{font-weight:400;color:var(--text-tertiary);margin-right:6px}
.hv-c .hh b{font:600 16px/22px var(--font-heading)}
.hv-c .hh span{margin-left:10px;font:400 13px/18px var(--font-text);color:var(--text-tertiary)}
.hvB .k,.hvD .k{font:400 13px/18px var(--font-text);color:var(--text-tertiary)}
.hvB .v,.hvD .v{font:500 14px/20px var(--font-text);color:var(--text-primary);white-space:nowrap}
.q-ln2 .k{font-weight:400;color:var(--text-tertiary)}
.hb1 .q-ln1 .k{color:var(--text-tertiary);margin-right:-4px}
.hb3 .t .k{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.hb3 .t .v{font:600 18px/26px var(--font-heading);color:var(--text-primary)}
.q-ln1 .k{color:var(--text-tertiary);margin-right:-4px}
.sn-cal .q-mg .hn,.sn-cal .q-mg .hn .tx{min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
.qa-c .hh{display:flex;flex-direction:column;gap:2px;margin-bottom:12px}
.qa-c .hh b{font:600 16px/22px var(--font-heading)}
.qa-c .hh span{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.rp-in.rp-ph .v{color:var(--text-tertiary)}
.rp-yb .v{text-align:right}
.rp-yb .v b{display:block;font:600 18px/24px var(--font-heading);color:var(--text-primary)}
.rp-yb .v span{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.nd.exp .rows{display:flex;flex-direction:column;gap:2px;border-top:1px solid var(--border-divider);padding-top:10px}
.nd.exp .rw{display:flex;align-items:center;gap:10px;min-height:32px;font:400 14px/20px var(--font-text);color:var(--text-primary)}
.nd.exp .rw .i16{color:var(--text-tertiary);flex:none}
.nd.exp .rw .k{width:88px;flex:none;color:var(--text-secondary)}
.nd.exp .rw .v{min-width:0;flex:1;display:flex;align-items:center;gap:8px;white-space:nowrap}
.nd.exp .rw .v .av{width:20px;height:20px;font-size:8px;flex:none}
.nd.exp .rw .v .grow{flex:1}
.pc-card .rows .rw .k{width:88px}
.pc-card .rows .rw .v .grow{flex:1}
.pc-card .chg{height:28px;padding:0 10px;border-radius:8px;border:1px solid var(--border-field);background:var(--surface-card);font:500 13px/18px var(--font-text);display:inline-flex;align-items:center;flex:none}
.pc-card .ocft{display:flex;justify-content:flex-end}
.pc-card .notch{position:absolute;top:-8px;width:14px;height:14px;background:var(--surface-overlay);border-left:1px solid var(--border-divider);border-top:1px solid var(--border-divider);transform:rotate(45deg);border-radius:3px 0 0 0}
.pc-card.sheet{position:absolute;top:auto;box-shadow:var(--shadow-3)}
.rail .i20{width:20px;height:20px}
.pc-card{overflow:visible;position:absolute;z-index:8;width:340px;box-sizing:border-box;background:var(--surface-overlay);border:1px solid var(--border-divider);border-radius:var(--radius-card);box-shadow:var(--shadow-2);padding:16px;display:flex;flex-direction:column;gap:14px;font-family:var(--font-text)}
.pc-card.usel{border:1.5px solid var(--accent);box-shadow:0 0 18px 2px color-mix(in srgb,var(--accent) 20%,transparent),0 8px 32px color-mix(in srgb,var(--accent) 16%,transparent);z-index:3}
.pc-card .hh{display:flex;gap:12px;align-items:center}
.pc-card .hh .av{width:48px;height:48px;font-size:16px;flex:none}
.pc-card .hn{font:600 16px/24px var(--font-text);color:var(--text-primary)}
.pc-card .hj{font:400 14px/20px var(--font-text);color:var(--text-secondary)}
.pc-card .x{position:absolute;right:10px;top:10px;width:32px;height:32px;display:grid;place-items:center;border-radius:8px;color:var(--text-tertiary)}
.pc-card .rows{display:flex;flex-direction:column;gap:2px;border-top:1px solid var(--border-divider);padding-top:12px}
.pc-card .rw{display:flex;align-items:center;gap:10px;min-height:32px;font:400 14px/20px var(--font-text);color:var(--text-primary)}
.pc-card .rw .i16{color:var(--text-tertiary);flex:none}
.pc-card .rw .k{width:96px;flex:none;color:var(--text-secondary)}
.pc-card .rw .v{min-width:0;flex:1;display:flex;align-items:center;gap:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc-card .rw .v .av{width:20px;height:20px;font-size:8px;flex:none}
.pc-card .rw a{color:var(--text-primary);text-decoration:none}
.pc-card .rw .grow{flex:1}
.pc-card .rw a.chg{color:var(--accent);font:500 13px/18px var(--font-text);flex:none}
.pc-card .rw .v{overflow:visible}
.pc-card .ft{display:flex;gap:8px;align-items:center;justify-content:flex-end}
.pc-card .ft .grow{flex:1}
.pc-card .ft .btn.ico,.pc-strip .btn.ico{width:40px;padding:0;justify-content:center}
.pc-card .note{font:400 13px/18px var(--font-text);color:var(--text-secondary)}
.pc-card .fld{height:40px;box-sizing:border-box;border:1px solid var(--accent);box-shadow:0 0 0 3px var(--accent-subtle);border-radius:10px;padding:0 12px;display:flex;align-items:center;gap:8px;font:400 14px/20px var(--font-text);color:var(--text-primary)}
.pc-card .fld .i16{color:var(--text-tertiary)}
.pc-card .lst{border:1px solid var(--border-divider);border-radius:10px;box-shadow:var(--shadow-2);padding:4px;margin-top:-8px;background:var(--surface-overlay)}
.pc-card .lst .o{display:flex;align-items:center;gap:10px;height:40px;padding:0 8px;border-radius:8px;font:400 14px/20px var(--font-text)}
.pc-card .lst .o.on{background:var(--accent-subtle)}
.pc-card .lst .o .av{width:24px;height:24px;font-size:9px}
.pc-card .lst .o span.j{color:var(--text-tertiary);font-size:13px;margin-left:auto}
.pc-strip .hn{font:600 15px/20px var(--font-text)}
.pc-strip .hj{font:400 13px/18px var(--font-text);color:var(--text-secondary)}
.ap .i20{width:20px;height:20px;flex:none}
```

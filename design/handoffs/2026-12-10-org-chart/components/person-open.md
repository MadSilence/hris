# person-open

Picked person: the card opens in place (360) — rows, Change, Open profile; accent glow

Source: `screens/org-chart/export/OC03-PersonPicked.html`. Crop at 2×: `components/person-open@2x.png`.

## Computed (final values)

```
div.nd.sel.exp — 360×376 · bg rgb(255, 255, 255) · border 1px rgb(110, 22, 48) · radius 16px · padding 15.5px · gap 12px · shadow color(srgb 0.431373 0.0862745 0.188235 / 0.2) 0px 0px 18px 2px, color(srgb 0.431373 0.0862745 0.188235 / 0.16) 0px 8px 32px 0px
  span.x — 32×32 · radius 8px · grid 32px
    svg.i16 — 16×16 · icon rgb(107, 107, 112)
  span.hd — 327×40 · padding 0px 44px 0px 0px · gap 10px
    span.av.t-teal — 40×40 · "JS" Inter 14px/20px 600 rgb(10, 76, 81) · bg rgb(226, 237, 238) · radius 999px · grid 40px
    span.ocn — 87×24 · "John Smith" Inter 16px/24px 600 rgb(11, 11, 12)
  span.ocj2 — 327×18 · "Engineering manager" Inter 13px/18px 400 rgb(69, 69, 74)
  div.rows — 327×213 · border 1px rgb(234, 234, 236) · padding 10px 0px 0px · gap 2px
    div.rw — 327×32 · gap 10px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
      span.k — 88×20 · "Department" Inter 14px/20px 400 rgb(69, 69, 74)
      span.v — 203×20 · "Engineering" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
    div.rw — 327×32 · gap 10px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
      span.k — 88×20 · "Team" Inter 14px/20px 400 rgb(69, 69, 74)
      span.v — 203×20 · "Platform" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
    div.rw — 327×32 · gap 10px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
      span.k — 88×20 · "Manager" Inter 14px/20px 400 rgb(69, 69, 74)
      span.v — 203×28 · gap 8px
        span.av.t-teal — 20×20 · "RH" Inter 8px/20px 600 rgb(10, 76, 81) · bg rgb(226, 237, 238) · radius 999px · grid 20px
        span — 89×20 · "Robert Hayes" Inter 14px/20px 400 rgb(11, 11, 12)
        span.chg — 70×28 · "Change" Inter 13px/18px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px rgb(218, 218, 223) · radius 8px · padding 0px 10px · gap 6px
    div.rw — 327×32 · gap 10px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
      span.k — 88×20 · "Reports" Inter 14px/20px 400 rgb(69, 69, 74)
      span.v — 203×20 · "8 people" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
    div.rw — 327×32 · gap 10px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
      span.k — 88×20 · "Location" Inter 14px/20px 400 rgb(69, 69, 74)
      span.v — 203×20 · "Vilnius" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
    div.rw — 327×32 · gap 10px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
      span.k — 88×20 · "Start date" Inter 14px/20px 400 rgb(69, 69, 74)
      span.v — 203×20 · "21 Aug 2023" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
  div.ocft — 327×36 · gap 8px
    button.btn.sec — 137×36 · "Open profile" Inter 14px/20px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px rgb(218, 218, 223) · radius 8px · padding 0px 14px · gap 8px
      svg.i16 — 16×16 · icon rgb(11, 11, 12)
  span.fold — 42×24 · "8" Inter 12px/16px 600 rgb(69, 69, 74) · bg rgb(255, 255, 255) · border 1px rgb(180, 180, 186) · radius 999px · padding 0px 8px · gap 2px · shadow rgba(11, 11, 12, 0.05) 0px 1px 2px 0px
    svg.i14 — 14×14 · icon rgb(69, 69, 74)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.fold{display:flex;align-items:center;gap:12px;padding:12px 16px;border:1px solid var(--border-divider);border-radius:var(--radius-card);box-shadow:var(--shadow-0)}
.fold .tile{width:40px;height:40px;border-radius:var(--radius-control);background:var(--surface-subtle);display:grid;place-items:center;color:var(--text-secondary)}
.fold b{display:block;font:500 14px/20px var(--font-text)}
.fold span{font:var(--type-hint);color:var(--text-tertiary)}
.fold .i16.more{margin-left:auto;color:var(--text-tertiary)}
.tr.sel{background:var(--accent-subtle)}
.att .hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.att .hd h2{margin:0;font:var(--type-section);letter-spacing:-.01em}
.r.sel{background:var(--accent-subtle)}
.t1 .k{color:var(--text-tertiary);font-weight:400;font-size:13px}
.fc .k{color:var(--text-tertiary);font-weight:400}
.crumbs .k{font:var(--type-body);color:var(--text-tertiary);margin-left:4px}
.mvl .it .k{color:var(--text-tertiary);font:var(--type-hint)}
.tbl2 .r.hov,.tbl2 .r.sel{border-radius:var(--radius-control)}
.wst.exp{color:var(--status-declined-text)}
.wst.exp .i14{color:var(--status-declined-icon)}
.ex.exp{color:var(--status-declined-text)}
.ex.exp .i14{color:var(--status-declined-icon)}
.exd.exp i{background:var(--status-declined-fill)}
.ex2 .exp{color:var(--status-declined-text)}
.dp .g span.sel i{width:32px;height:32px;border-radius:999px;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;font-style:normal;font-weight:600}
.ftr .exp{font:var(--type-hint);color:var(--text-tertiary);max-width:280px;margin-right:auto;display:flex;gap:8px;align-items:flex-start}
.ftr .exp .i16{flex:none;margin-top:1px}
.rr.sel{background:var(--accent-subtle)}
.rr.oth.sel{grid-template-columns:16px auto minmax(0,1fr);padding-top:8px;padding-bottom:8px}
.rr.oth.sel>span:nth-child(3){display:none}
.rr.oth.sel .inp{grid-column:3}
.dkf .hd{display:flex;align-items:flex-start;gap:12px}
.inp.sm.sel{gap:6px}
.inp.sm.sel .ch{margin-left:auto}
.inp.rn .sel{background:var(--accent-muted);border-radius:2px;padding:1px 0}
.inp.rn.big .sel{background:var(--surface-mist)}
.c-d>i.sel{background:var(--accent-subtle)}
.c-pop .hd{display:flex;align-items:center;gap:12px}
.c-pop .hd .av{width:36px;height:36px;font-size:13px}
.c-pop .hd .t{display:flex;flex-direction:column;min-width:0;flex:1}
.c-pop .hd .t b{font:600 15px/22px var(--font-heading)}
.c-pop .hd .t span{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.c-pop .rows{display:flex;flex-direction:column;gap:8px}
.c-pop .rw{display:flex;align-items:center;gap:10px;font:400 14px/20px var(--font-text);color:var(--text-primary)}
.c-pop .rw .i16{color:var(--text-tertiary);flex:none}
.c-pop .rw .mut{color:var(--text-tertiary);margin-left:auto;font-size:13px}
.pf-bal .r .v{display:flex;flex-direction:column;align-items:flex-end}
.pf-bal .r .v b{font:600 18px/24px var(--font-heading)}
.pf-bal .r .v span{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.pf-bal .r .v.nl b{font:500 14px/20px var(--font-text);color:var(--text-secondary)}
.mv .bl .r .v{font:600 16px/22px var(--font-heading)}
.mv .bl .r .v small{font:400 12px/16px var(--font-text);color:var(--text-tertiary);margin-left:4px}
.mv .bl .r .v.nl{font:500 13px/18px var(--font-text);color:var(--text-secondary)}
.q-bal .r .v{display:flex;flex-direction:column;align-items:flex-end}
.q-bal .r .v b{font:600 18px/26px var(--font-heading)}
.q-bal .r .v span{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.q-bal .r .v.nl b{font:500 14px/20px var(--font-text);color:var(--text-secondary)}
.q-bal .r .v b{font:600 24px/28px var(--font-heading);letter-spacing:-.01em}
.q-g .k{font:400 13px/18px var(--font-text);color:var(--text-tertiary)}
.q-g .v{font:500 14px/20px var(--font-text);color:var(--text-primary);white-space:nowrap}
.q-line .k{font-weight:400;color:var(--text-tertiary);margin-right:6px}
.hvB .k,.hvD .k{font:400 13px/18px var(--font-text);color:var(--text-tertiary)}
.hvB .v,.hvD .v{font:500 14px/20px var(--font-text);color:var(--text-primary);white-space:nowrap}
.q-ln2 .k{font-weight:400;color:var(--text-tertiary)}
.hb1 .q-ln1 .k{color:var(--text-tertiary);margin-right:-4px}
.hb3 .t .k{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.hb3 .t .v{font:600 18px/26px var(--font-heading);color:var(--text-primary)}
.q-ln1 .k{color:var(--text-tertiary);margin-right:-4px}
.rm-d.sel{background:color-mix(in srgb,var(--accent) 6%,#fff)}
.rp-in.rp-ph .v{color:var(--text-tertiary)}
.rp-yb .v{text-align:right}
.rp-yb .v b{display:block;font:600 18px/24px var(--font-heading);color:var(--text-primary)}
.rp-yb .v span{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.cl-cal .rm-d.we.sel{background:color-mix(in srgb,var(--accent) 6%,#fff)}
.rm-d.out.sel:not(.s0):not(.s1) i,.rm-d.out.sel:not(.s0):not(.s1){color:var(--text-primary)}
.rm-g .rm-d.sel,.cl-cal .rm-g .rm-d.we.sel{border-radius:0;background:linear-gradient(color-mix(in srgb,var(--accent) 6%,#fff),color-mix(in srgb,var(--accent) 6%,#fff)) center/100% calc(100% - 4px) no-repeat}
.rm-g .rm-d.sel.s0,.cl-cal .rm-g .rm-d.we.sel.s0{background:linear-gradient(to right,transparent 50%,color-mix(in srgb,var(--accent) 6%,#fff) 50%) center/100% calc(100% - 4px) no-repeat}
.rm-g .rm-d.sel.s1,.cl-cal .rm-g .rm-d.we.sel.s1{background:linear-gradient(to left,transparent 50%,color-mix(in srgb,var(--accent) 6%,#fff) 50%) center/100% calc(100% - 4px) no-repeat}
.rm-g .rm-d.sel.s0.s1{background:none}
.pl-r.sel{background:color-mix(in srgb,var(--accent) 4%,#fff)}
.pop .mi .hd{color:var(--text-tertiary);display:inline-flex}
.dlgx .hd{display:flex;align-items:flex-start;gap:12px}
.dlgx .hd p{margin:4px 0 0;color:var(--text-secondary);font:400 14px/20px var(--font-text)}
.dlgx .hd .x{margin-left:auto;color:var(--text-tertiary);display:inline-flex}
.v2-r.sel{background:color-mix(in srgb,var(--accent) 4%,#fff)}
.v2-r.hov,.v2-r.sel{background:none}
.v2-r.sel::before{content:'';position:absolute;inset:0 20px;border-radius:8px;background:var(--accent-subtle);z-index:-1}
.v2 .v2-r.sel{background:none}
.nd{position:absolute;width:240px;height:120px;box-sizing:border-box;background:var(--surface-card);border:1px solid var(--border-divider);border-radius:var(--radius-card);box-shadow:var(--shadow-1);padding:16px;display:flex;flex-direction:column;gap:8px;font-family:var(--font-text)}
.nd .kd{display:flex;align-items:center;gap:8px;font:500 12px/16px var(--font-text);color:var(--text-tertiary);white-space:nowrap;overflow:hidden;padding-right:56px}
.nd .kd .av{width:20px;height:20px;font-size:8px;flex:none}
.nd .kd em{font-style:normal;overflow:hidden;text-overflow:ellipsis}
.nd .ocn{font:600 15px/22px var(--font-text);color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nd .ocn.two{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.nd .ocj{font:400 12px/16px var(--font-text);color:var(--text-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:-4px}
.nd .two-av{display:flex;gap:8px;align-items:flex-start}
.nd .hd{display:flex;align-items:center;gap:10px;padding-right:44px;min-width:0}
.nd .hd .av{width:32px;height:32px;font-size:12px;flex:none}
.nd .hd .ocn{min-width:0}
.nd .ocj2{font:400 13px/18px var(--font-text);color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:0}
.nd .ocd2{font:400 12px/16px var(--font-text);color:var(--text-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:-2px}
.nd .ogl{display:flex;gap:10px;min-width:0}
.nd .og{display:inline-flex;align-items:center;gap:4px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nd .og .i14{width:13px;height:13px;flex:none;color:var(--text-tertiary)}
.nd.exp{width:360px;height:auto;gap:12px;z-index:3}
.nd.exp .hd .av{width:40px;height:40px;font-size:14px}
.nd.exp .hd .ocn{font-size:16px;line-height:24px}
.nd.exp .x{position:absolute;right:10px;top:10px;width:32px;height:32px;display:grid;place-items:center;border-radius:8px;color:var(--text-tertiary)}
.nd.exp .rows{display:flex;flex-direction:column;gap:2px;border-top:1px solid var(--border-divider);padding-top:10px}
.nd.exp .rw{display:flex;align-items:center;gap:10px;min-height:32px;font:400 14px/20px var(--font-text);color:var(--text-primary)}
.nd.exp .rw .i16{color:var(--text-tertiary);flex:none}
.nd.exp .rw .k{width:88px;flex:none;color:var(--text-secondary)}
.nd.exp .rw .v{min-width:0;flex:1;display:flex;align-items:center;gap:8px;white-space:nowrap}
.nd.exp .rw .v .av{width:20px;height:20px;font-size:8px;flex:none}
.nd.exp .rw .v .grow{flex:1}
.nd.exp .chg{height:28px;padding:0 10px;border-radius:8px;border:1px solid var(--border-field);background:var(--surface-card);font:500 13px/18px var(--font-text);color:var(--text-primary);display:inline-flex;align-items:center;gap:6px;flex:none}
.nd.exp .chg .i14{color:var(--text-secondary)}
.nd.exp .ocft{display:flex;justify-content:flex-end;gap:8px}
.nd.exp .note{font:400 13px/18px var(--font-text);color:var(--text-secondary)}
.nd.exp .fld{height:40px;box-sizing:border-box;border:1px solid var(--accent);box-shadow:0 0 0 3px var(--accent-subtle);border-radius:10px;padding:0 12px;display:flex;align-items:center;gap:8px;font:400 14px/20px var(--font-text)}
.nd.exp .fld .i16{color:var(--text-tertiary)}
.nd.exp .lst{border:1px solid var(--border-divider);border-radius:10px;padding:4px;margin-top:-4px}
.nd.exp .lst .o{display:flex;align-items:center;gap:10px;height:40px;padding:0 8px;border-radius:8px;font:400 14px/20px var(--font-text)}
.nd.exp .lst .o.on{background:var(--accent-subtle)}
.nd.exp .lst .o .av{width:24px;height:24px;font-size:9px}
.nd.exp .lst .o span.j .i16{color:var(--accent)}
.nd.exp .lst .o span.j{color:var(--text-tertiary);font-size:13px;margin-left:auto}
.nd.exp .chg-rows{padding-top:16px;gap:0}
.nd.exp .chg-rows .lbl{font:500 13px/18px var(--font-text);color:var(--text-secondary);margin-bottom:6px}
.nd.exp .chg-rows .lst{margin-top:8px}
.nd.exp .lst.scroll{height:248px;overflow:hidden;position:relative;-webkit-mask-image:linear-gradient(to bottom,#000 85%,transparent);mask-image:linear-gradient(to bottom,#000 85%,transparent)}
.nd.exp .lst .sb{position:absolute;right:3px;top:6px;width:4px;height:120px;border-radius:999px;background:var(--gray-200)}
.nd.exp .oc-alt{border-top:1px solid var(--border-divider);padding-top:8px;display:flex;flex-direction:column;gap:2px}
.pc-card .rows .rw .k{width:88px}
.pc-card .rows .rw .v .grow{flex:1}
.pc-card .chg{height:28px;padding:0 10px;border-radius:8px;border:1px solid var(--border-field);background:var(--surface-card);font:500 13px/18px var(--font-text);display:inline-flex;align-items:center;flex:none}
.pc-card .ocft{display:flex;justify-content:flex-end}
.nd.hov{border-color:var(--border-field);box-shadow:var(--shadow-2)}
.nd.sel{border:1.5px solid var(--accent);box-shadow:0 0 18px 2px color-mix(in srgb,var(--accent) 20%,transparent),0 8px 32px color-mix(in srgb,var(--accent) 16%,transparent);padding:15.5px}
.nd.drop{border:1.5px dashed var(--accent-ring);background:var(--accent-subtle);box-shadow:none;padding:15.5px}
.nd.ghost{border:1.5px dashed var(--border-strong);background:transparent;box-shadow:none}
.nd.ghost>*{visibility:hidden}
.nd.drag{box-shadow:var(--shadow-4);transform:rotate(-1.5deg)}
.nd .you{position:absolute;right:14px;top:14px;font:600 11px/16px var(--font-text);color:var(--accent);background:var(--accent-subtle);border-radius:999px;padding:0 6px}
.nd .stp{position:absolute;right:12px;top:12px}
.nd .stp .r0-sp{height:20px;font-size:11px;padding:0 7px}
.fold{position:absolute;left:50%;bottom:-12px;transform:translateX(-50%);height:24px;min-width:24px;box-sizing:border-box;padding:0 8px;border-radius:999px;background:var(--surface-card);border:1px solid var(--border-strong);display:flex;align-items:center;justify-content:center;gap:2px;font:600 12px/16px var(--font-text);color:var(--text-secondary);z-index:2}
.fold .i14{color:var(--text-secondary)}
.fold.op{padding:0 4px}
.nd .grip{position:absolute;right:12px;top:16px;color:var(--text-tertiary);display:flex}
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
```

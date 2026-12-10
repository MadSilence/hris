# node-status

Person card with a status pill (Joining)

Source: `screens/org-chart/export/OC05-BranchOpen.html`. Crop at 2×: `components/node-status@2x.png`.

## Computed (final values)

```
div.nd — 142×71 · bg rgb(255, 255, 255) · border 1px rgb(234, 234, 236) · radius 16px · padding 16px · gap 8px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px
  span.hd — 122×19 · padding 0px 44px 0px 0px · gap 10px
    span.av.t-plum — 19×19 · "JT" Inter 12px/20px 600 rgb(68, 31, 86) · bg rgb(236, 230, 239) · radius 999px · grid 32px
    span.ocn — 51×13 · "Jack Turner" Inter 15px/22px 600 rgb(11, 11, 12)
  span.ocj2 — 122×11 · "Frontend engineer" Inter 13px/18px 400 rgb(69, 69, 74)
  span.ocd2.ogl — 122×9 · gap 10px
    span.og — 50×9 · "Engineering" Inter 12px/16px 400 rgb(107, 107, 112) · gap 4px
      svg.i14 — 8×8 · icon rgb(107, 107, 112)
    span.og — 25×9 · "Web" Inter 12px/16px 400 rgb(107, 107, 112) · gap 4px
      svg.i14 — 8×8 · icon rgb(107, 107, 112)
  span.stp — 43×12 · gap 12px
    span.r0-sp.sch — 43×12 · "Joining" Inter 11px/16px 600 rgb(11, 82, 87) · bg rgb(227, 243, 243) · radius 999px · padding 0px 7px · gap 5px
      svg.i14 — 8×8 · icon rgb(14, 106, 112)
```

## CSS rules for these classes (board CSS + the page's own styles, cascade order — later wins)

```css
.att .hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.att .hd h2{margin:0;font:var(--type-section);letter-spacing:-.01em}
.dkf .hd{display:flex;align-items:flex-start;gap:12px}
.stp{display:flex;gap:12px;align-items:flex-start}
.stp .sn{width:24px;flex:none;padding-top:8px;display:flex;justify-content:center}
.stp .sn span{width:24px;height:24px;border-radius:999px;background:var(--accent-subtle);color:var(--accent-text);font:600 12px/24px var(--font-text);text-align:center}
.stp .sb{flex:1;min-width:0;border:1px solid var(--border-divider);border-radius:var(--radius-card);padding:6px 12px 10px;display:flex;flex-direction:column}
.stp .sb>.sr:last-child{border-bottom:0}
.stp .sb:not(:has(.addp)){padding-bottom:6px}
.sa2 .stp .sb{padding:4px 10px 8px}
.c-pop .hd{display:flex;align-items:center;gap:12px}
.c-pop .hd .av{width:36px;height:36px;font-size:13px}
.c-pop .hd .t{display:flex;flex-direction:column;min-width:0;flex:1}
.c-pop .hd .t b{font:600 15px/22px var(--font-heading)}
.c-pop .hd .t span{font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.r0-sp{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 10px 0 8px;border-radius:999px;font:600 12px/16px var(--font-text);white-space:nowrap}
.r0-sp.sch{background:var(--status-scheduled-bg);color:var(--status-scheduled-text)}
.r0-sp.sch .i14{color:var(--status-scheduled-icon)}
.r0-sp.pen{background:var(--status-pending-bg);color:var(--status-pending-text)}
.r0-sp.pen .i14{color:var(--status-pending-icon)}
.r0-sp.ina{background:var(--status-inactive-bg);color:var(--status-inactive-text);border:1px solid var(--status-inactive-border);padding:0 10px}
.r0-sp.act{background:var(--status-approved-bg);color:var(--status-approved-text)}
.r0-sp.act .i14{color:var(--status-approved-icon)}
.r0-b>.r0-sp{margin-right:8px}
.r0-b>.r0-sp{margin-right:24px}
.r0-sp.drf{background:var(--status-draft-bg);color:var(--status-draft-text);border:1px dashed var(--status-draft-border)}
.r0-sp.drf .i14{color:var(--status-draft-icon)}
.r0-sp.blk{background:var(--status-declined-bg);color:var(--status-declined-text)}
.r0-sp.blk .i14{color:var(--status-declined-icon)}
.r0-sp.ina{background:#F3F3F5;color:#45454A;border:0}
.r0-sp{box-sizing:border-box;height:24px}
.pl-st .r0-sp{margin:0}
.r0-sp{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 10px 0 8px;border-radius:999px;font:600 12px/16px var(--font-text);white-space:nowrap}
.r0-sp.act{background:var(--status-approved-bg);color:var(--status-approved-text)}
.r0-sp.act .i14{color:var(--status-approved-icon)}
.r0-sp.sch{background:var(--status-scheduled-bg);color:var(--status-scheduled-text)}
.r0-sp.sch .i14{color:var(--status-scheduled-icon)}
.r0-sp.pen{background:var(--status-pending-bg);color:var(--status-pending-text)}
.r0-sp.pen .i14{color:var(--status-pending-icon)}
.r0-sp.ina{background:var(--status-inactive-bg);color:var(--status-inactive-text);border:1px solid var(--status-inactive-border);padding:0 10px}
.r0-sp.drf{background:var(--status-draft-bg);color:var(--status-draft-text);border:1px dashed var(--status-draft-border);padding:0 10px}
.r0-sp.blk{background:var(--status-declined-bg);color:var(--status-declined-text)}
.r0-sp.blk .i14{color:var(--status-declined-icon)}
.pop .mi .hd{color:var(--text-tertiary);display:inline-flex}
.dlgx .hd{display:flex;align-items:flex-start;gap:12px}
.dlgx .hd p{margin:4px 0 0;color:var(--text-secondary);font:400 14px/20px var(--font-text)}
.dlgx .hd .x{margin-left:auto;color:var(--text-tertiary);display:inline-flex}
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
.nd.hov{border-color:var(--border-field);box-shadow:var(--shadow-2)}
.nd.sel{border:1.5px solid var(--accent);box-shadow:0 0 18px 2px color-mix(in srgb,var(--accent) 20%,transparent),0 8px 32px color-mix(in srgb,var(--accent) 16%,transparent);padding:15.5px}
.nd.drop{border:1.5px dashed var(--accent-ring);background:var(--accent-subtle);box-shadow:none;padding:15.5px}
.nd.ghost{border:1.5px dashed var(--border-strong);background:transparent;box-shadow:none}
.nd.ghost>*{visibility:hidden}
.nd.drag{box-shadow:var(--shadow-4);transform:rotate(-1.5deg)}
.nd .you{position:absolute;right:14px;top:14px;font:600 11px/16px var(--font-text);color:var(--accent);background:var(--accent-subtle);border-radius:999px;padding:0 6px}
.nd .stp{position:absolute;right:12px;top:12px}
.nd .stp .r0-sp{height:20px;font-size:11px;padding:0 7px}
.nd .grip{position:absolute;right:12px;top:16px;color:var(--text-tertiary);display:flex}
```

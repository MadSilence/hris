# logged-by-day-card

The day card with "Logged by {full name}" under the time piece.

Source: `screens/logged-by/export/AT3-LoggedBy.html` (picture `screens/logged-by/images/AT3-LoggedBy.png`). Crop at 2×: `components/logged-by-day-card@2x.png`. Size 340 × 350.

## Computed (final values, after all CSS layers)

```
div.q-card — 340×350 · bg rgb(255, 255, 255) · border 1px solid rgb(234, 234, 236) · radius 16px · padding 20px · gap 14px
  div.lf2 — 298×308 · gap 20px
    div.lf2-t — 298×68
      div — 266×68 · gap 2px
        span — 266×16 · "Logged" Inter 12px/16px 500 rgb(107, 107, 112)
        b — 266×28 · "Tue, 17 Nov" Inter Tight 20px/28px 600 rgb(11, 11, 12)
        em — 266×20 · "8:00" Inter 14px/20px 400 rgb(69, 69, 74)
      button.btn.gh.ico.sm — 32×32 · border 1px solid rgba(0, 0, 0, 0) · radius 8px · gap 8px
        svg — 16×16 · icon  rgb(69, 69, 74)
    div — 298×130
      div — 298×65 · border 1px solid rgb(234, 234, 236) · padding 12px 0px · gap 2px
        div — 298×20
          span — 95×20 · "09:00 – 13:00" Inter 14px/20px 500 rgb(11, 11, 12)
          span — 31×20 · "4:00" Inter 14px/20px 500 rgb(11, 11, 12)
        span — 298×18 · "Interviews with the sales team" Inter 13px/18px 400 rgb(69, 69, 74)
      div — 298×65 · border 1px solid rgb(234, 234, 236) · padding 12px 0px · gap 2px
        div — 298×20
          span — 95×20 · "13:30 – 17:30" Inter 14px/20px 500 rgb(11, 11, 12)
          span — 31×20 · "4:00" Inter 14px/20px 500 rgb(11, 11, 12)
        span — 298×18 · "Logged by Mary Johnson" Inter 13px/18px 400 rgb(107, 107, 112)
    button.btn.gh.sm.qa-gh — 104×32 · "Add time" Inter 13px/20px 500 rgb(110, 22, 48) · border 1px solid rgba(0, 0, 0, 0) · radius 8px · padding 0px 12px · gap 6px
      svg.i16 — 16×16 · icon  rgb(110, 22, 48)
    div — 298×36 · gap 8px
      button.btn.pri — 298×36 · "Copy to other days" Inter 14px/20px 500 rgb(255, 255, 255) · bg rgb(110, 22, 48) · border 1px solid rgba(0, 0, 0, 0) · radius 8px · padding 0px 14px · gap 6px
        svg — 16×16 · icon Copy01Icon rgb(255, 255, 255)
```

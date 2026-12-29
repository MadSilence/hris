# attendance-card

The card on the profile’s Attendance tab. From `screens/attendance-reminded/export/AT-P03-Tab.html`. Crop at 2×: `attendance-card@2x.png`. x,y from the component's top left.

- `div.q-body > div.q-side > div.q-card` 0,0 340×319 · bg rgb(255, 255, 255) (--surface-page) · border 1px solid rgb(234, 234, 236) (--border-divider) · radius 16px · padding 20px · gap 16px
- `div.q-side > div.q-card > button.btn.pri.q-reqw` 21,21 298×36 · “Log hours” · font Inter 14px/20px 500 · color rgb(255, 255, 255) (--text-inverse) · bg rgb(110, 22, 48) (--sidebar-focus) · border 1px solid rgba(0, 0, 0, 0) · radius 8px · padding 0px 14px · gap 8px
- `div.q-card > button.btn.pri.q-reqw > svg.i16` 124,31 16×16 · icon AddIcon · color rgb(255, 255, 255) (--text-inverse)
- `div.q-card > div > div.q-lab` 21,77 298×16 · “Logged this period” · font Inter 12px/16px 500 · color rgb(107, 107, 112) (--text-tertiary)
- `div.q-card > div > div.sc-n` 21,97 298×40 · “91:00” · font Inter Tight 34px/40px 600 · ls -0.68px · color rgb(11, 11, 12) (--text-primary) · gap 8px
- `div > div.sc-n > small` 120,114 57×20 · “of 96:00” · font Inter 14px/20px 400 · color rgb(107, 107, 112) (--text-tertiary)
- `div.q-side > div.q-card > div.sc-bar` 21,153 298×6 · bg rgb(243, 243, 245) (--surface-mist) · radius 999px
- `div.q-card > div.sc-bar > i` 21,153 283×6 · bg rgb(110, 22, 48) (--sidebar-focus) · radius 999px
- `div.q-side > div.q-card > div.sc-l` 21,175 298×20 · “1 day with no hours” · font Inter 14px/20px 500 · color rgb(11, 11, 12) (--text-primary) · gap 10px
- `div.q-card > div.sc-l > i` 21,177 16×16 · bg rgb(255, 255, 255) (--surface-page) · border 1px dashed color(srgb 0.687059 0.569412 0.4) · radius 5px
- `div.q-side > div.q-card > div.sc-l` 21,211 298×20 · “+3:00 overtime” · font Inter 14px/20px 500 · color rgb(11, 11, 12) (--text-primary) · gap 10px
- `div.q-card > div.sc-l > i` 21,213 16×16 · bg color(srgb 0.715686 0.543137 0.594118) (--accent-ring) · radius 5px
- `div.q-side > div.q-card > div.sc-ws` 21,247 298×51 · “Mon–Fri · 8:00 a day” · font Inter 14px/20px 500 · color rgb(11, 11, 12) (--text-primary) · border T 1px solid rgb(234, 234, 236) (--border-divider) / R 0 / B 0 / L 0 · padding 12px 0px 0px · gap 2px
- `div.q-card > div.sc-ws > span` 21,260 298×16 · “Work schedule” · font Inter 12px/16px 400 · color rgb(107, 107, 112) (--text-tertiary)

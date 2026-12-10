# Selected category chip is never black (Ulia, 9 Dec 2026)

Where it came up: Reports › New report (frame RP23), copied from the built "New automation" dialog, where the selected category chip ("All") is filled with Ink (#0B0B0C, white text).

Decision: the selected chip takes the same look as a selected filter chip elsewhere in the product — fill #E9DCE0 (`--accent-muted`), border the same, text #6E1630 (`--accent-text`). No black fills anywhere (Ulia's standing rule).

For the code: "Category chips in New automation / New agent or flow / New report, and the chips of Edit home's Widgets panel: selected = accent-muted fill, accent-text; never Ink." (RP88 and RP89 are drawn on the built Edit home screen and still show its Ink chip — the rule above wins.)

# 1-lifecycle

The whole Lifecycle feature as approved by Ulia (board "Lifecycle", pages 1–6), plus the flows "Send a form" step that takes the same pattern.

Read in this order:
1. `FIXES-lifecycle.md` — what changes in the product, behaviour first.
2. `TASKS-lifecycle.md` — data and behaviour the product needs.
3. Each `screens/<folder>/spec.md`, in the order a person goes through it:
   lifecycle-page → lifecycle-template-editor → lifecycle-questionnaire-task → lifecycle-start-process → lifecycle-process-page → lifecycle-home-block → lifecycle-emails → lifecycle-link-page → lifecycle-offboarding → lifecycle-outside → flow-send-a-form.
4. For values: `measurements/<folder>/<frame>.md`; for parts: `components/index.html`.

Each spec lists every frame with what it shows. `export/<frame>.html` opens in a browser (stylesheets next to it); `images/<frame>.png` is the 1× picture at the frame's own size; `renders-2x/` the same at 2×.

The sidebar inside the frames is the product's sidebar as built; it is left out of the measurements.

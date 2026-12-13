// Next 16's own flat configs: `FlatCompat` over the legacy "next/…" names is gone with `next lint`.
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const RAW_HUE =
  "/(^|[\\s:])(bg|text|border|ring|fill|stroke|from|to|via|divide|outline|decoration|placeholder|accent|caret|shadow)(-[a-z]+)?-(brown|gray|slate|zinc|neutral|stone|red|rose|pink|fuchsia|purple|violet|indigo|green|emerald|lime|amber|yellow|orange|blue|sky|cyan|teal|success|danger|warning|info)-[0-9]/";
const RAW_HUE_MESSAGE =
  "Use a role of the noddo design system (text-secondary, bg-subtle, bg-accent, bg-status-approved-bg, a tag colour…) instead of a palette step — styles/globals.css lists them.";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      "node_modules/**",
      // Build output. `next.config.ts` sets distDir to `.next-dev`, which the default `.next` entry does not cover.
      ".next/**",
      ".next-dev/**",
      "out/**",
      "build/**",
      "coverage/**",
      "next-env.d.ts",
      // The designers' own measuring scripts arrive with each round; they run in Node, outside the app.
      "design/handoffs/**/tools/**",
    ],
  },
  {
    rules: {
      // Off: the `@modal` slot's `[...catchAll]` page matches every address, so the rule calls every `<a>` an internal
      // page, the deliberate full loads to `/login` and `/api/…` included. In-app links go through `Link` by convention.
      "@next/next/no-html-link-for-pages": "off",
      // The React Compiler's rules (eslint-plugin-react-hooks 7) are off: they flag code written for React without the
      // compiler, which is not on. Off until adopting it is its own piece of work; rules-of-hooks and exhaustive-deps stay.
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/error-boundaries": "off",
      "react-hooks/preserve-manual-memoization": "off",
      "react-hooks/purity": "off",
      "react-hooks/use-memo": "off",
      // A leading underscore marks a deliberately unused binding (route handlers that ignore `req`, destructures that
      // drop audit columns).
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
        },
      ],
      // Every colour is a role of the noddo design system (`styles/globals.css`). A palette step (`blue-700`) produces
      // no CSS since Tailwind's palette was switched off; `test/designSystemGuard.test.ts` says it for everything else. A
      // category takes the tag palette.
      "no-restricted-syntax": [
        "error",
        {
          selector: `Literal[value=${RAW_HUE}]`,
          message: RAW_HUE_MESSAGE,
        },
        {
          selector: `TemplateElement[value.raw=${RAW_HUE}]`,
          message: RAW_HUE_MESSAGE,
        },
        // A button with no `type` is a submit button inside any form, and Desact's Button sets no default.
        // `react/button-has-type` sees only the native element, so this covers `<Button>` too. `asChild` renders its child's tag.
        {
          selector:
            "JSXOpeningElement[name.name=/^(Button|button)$/]:not(:has(JSXAttribute[name.name='type'])):not(:has(JSXAttribute[name.name='asChild']))",
          message: 'Give the button a type: type="button", or type="submit" for the one that submits its form.',
        },
      ],
    },
  },
];

export default eslintConfig;

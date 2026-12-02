// Next 16's own flat configs (HARDENING_PLAN 3.3): `FlatCompat` over the legacy "next/…" names is gone with `next lint`.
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
      // Build output. `next.config.ts` sets distDir to `.next-dev`, so the default `.next` entry
      // never matched and `npm run lint` was linting ~2800 findings out of generated code.
      ".next/**",
      ".next-dev/**",
      "out/**",
      "build/**",
      "coverage/**",
      "next-env.d.ts",
    ],
  },
  {
    rules: {
      // Off since 2026-11-30: the `@modal` slot's `[...catchAll]` page (it keeps the news-post dialog from crashing
      // Next's router, `app/(app)/@modal/[...catchAll]/page.tsx`) matches every address, so the rule began to call
      // each `<a>` an internal page — the deliberate full loads to `/login` and the auth `/api/…` starts among them.
      // In-app links go through `Link` by convention; the rule could not tell those apart any more.
      "@next/next/no-html-link-for-pages": "off",
      // eslint-plugin-react-hooks 7 (with eslint-config-next 16, 2026-12-01) brought the React Compiler's rules as
      // errors: 205 findings over code written for React without the compiler — setState in an effect, a ref read
      // in render, a function used above its declaration, JSX inside an RSC page's try. None is a fault at run time
      // without the compiler, and the compiler is not on. They are off until adopting it is its own piece of work
      // (development_plan/HARDENING_PLAN.md § 5, 5.7); rules-of-hooks and exhaustive-deps stay as they were.
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/error-boundaries": "off",
      "react-hooks/preserve-manual-memoization": "off",
      "react-hooks/purity": "off",
      "react-hooks/use-memo": "off",
      // The codebase already marks a deliberately-unused binding with a leading underscore —
      // route handlers that ignore `req`, destructures that drop audit columns. Honour that
      // convention so the rule reports only the genuinely leftover ones.
      // Raised to error when there were no findings, so the move was free and dead imports stop
      // accumulating silently.
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
        },
      ],
      // Every colour is a role of the noddo design system (`styles/globals.css`): text, surface, border,
      // accent, status, tag. A palette step — `brown-50`, `blue-700`, `success-600` — produces no CSS at
      // all since Tailwind's palette was switched off, so this rule says so in the editor;
      // `test/designSystemGuard.test.ts` says it for everything else. A category takes the tag palette.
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
        // A button with no `type` is a submit button inside any form it ends up in, and Desact's
        // Button sets no default. It swallowed a step of the welcome once (NEED_TO_DISCUSS § 20); the
        // owner chose this rule over changing the kit (2026-10-27). `react/button-has-type` sees only
        // the native element, so the selector covers `<Button>` too. `asChild` renders its child's tag.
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

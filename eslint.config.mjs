import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Diagnostic scripts run outside the app bundle.
    "scripts/db/**",
    "scripts/check-turso.mjs",
  ]),
  {
    rules: {
      /*
       * This app routes through a [locale] segment and uses API route handlers
       * as file downloads. The rule's path resolution doesn't model either, so
       * it flags legitimate `<a href="/api/admin/export/...">` download links
       * and the global error boundary (which cannot use next/link because the
       * root layout may have failed). Client navigation is still enforced by
       * convention: every internal page link uses i18n/navigation's Link.
       */
      "@next/next/no-html-link-for-pages": "off",
    },
  },
  {
    /*
     * Next's generateMetadata/generateStaticParams signatures are fixed by the
     * framework, so a page whose metadata does not depend on `params` still has
     * to declare it. Underscore-prefixed args are the documented escape hatch.
     */
    files: ["app/**/page.tsx", "app/**/layout.tsx"],
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
]);

export default eslintConfig;

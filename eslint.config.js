import js from "@eslint/js";
import globals from "globals";
import tseslint from "@typescript-eslint/eslint-plugin";
import tsparser from "@typescript-eslint/parser";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import reactRefreshPlugin from "eslint-plugin-react-refresh";
import prettierConfig from "eslint-config-prettier";

export default [
  // Ignore patterns (replaces .eslintignore)
  {
    ignores: [
      "dist/**",
      "build/**",
      "public/**",
      "node_modules/**",
      ".react-router/**",
      "coverage/**",
      "*.config.js",
      "*.config.cjs",
      "*.config.mjs",
      ".eslintrc.cjs",
      "vite.config.ts",
      "vitest.config.ts",
      "react-router.config.ts",
      ".env",
      ".cursor/rules/candidate-rules.mdc",
    ],
  },

  // Base JavaScript config
  js.configs.recommended,

  // Global settings for all files
  {
    files: ["**/*.{js,mjs,cjs,jsx,ts,tsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.es2021,
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },

  // TypeScript-specific configuration
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        project: "./tsconfig.json",
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
    },
    rules: {
      // TypeScript recommended rules
      ...tseslint.configs.recommended.rules,

      // Customize TypeScript rules
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/no-floating-promises": "warn", // It should be "error" but can be too strict and advanced in some cases
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/no-misused-promises": [
        "error",
        {
          checksVoidReturn: {
            attributes: false, // Allow onClick={async () => ...} - catches real bugs but allows async event handlers
          },
        },
      ],

      // Allow empty interfaces (common in React Router)
      "@typescript-eslint/no-empty-interface": "off",

      // Warn on non-null assertions (common with MongoDB)
      "@typescript-eslint/no-non-null-assertion": "warn",
    },
  },

  // React configuration
  {
    files: ["**/*.{jsx,tsx}"],
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
      "react-refresh": reactRefreshPlugin,
    },
    rules: {
      // React recommended rules
      ...reactPlugin.configs.recommended.rules,
      ...reactHooksPlugin.configs.recommended.rules,

      // React 17+ doesn't need React in scope
      "react/react-in-jsx-scope": "off",
      "react/jsx-uses-react": "off",

      // Using TypeScript for prop validation
      "react/prop-types": "off",

      // React Hooks rules
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",

      // React Refresh (for Vite/Fast Refresh) - off because it conflicts with React Router file structure
      "react-refresh/only-export-components": "off",

      // Allow target="_blank" with rel (React Router links)
      "react/jsx-no-target-blank": ["error", { allowReferrer: true }],
    },
  },

  // General code quality rules (applies to all files)
  {
    files: ["**/*.{js,mjs,cjs,jsx,ts,tsx}"],
    rules: {
      // ===================================
      // FORMATTING RULES - ALL OFF
      // (Prettier handles these)
      // ===================================
      indent: "off",
      quotes: "off",
      semi: "off",
      "comma-dangle": "off",
      "max-len": "off",
      "object-curly-spacing": "off",
      "array-bracket-spacing": "off",

      // ===================================
      // CODE QUALITY RULES
      // ===================================

      // Console usage - can be too strict in development, but it should be "warn or error" in production
      "no-console": ["off", { allow: ["warn", "error", "info"] }],

      // Debugger - warn instead of error for development, but it should be "error" in production
      "no-debugger": "warn",

      // Best practices
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-var": "error",
      "prefer-const": "warn",
      "prefer-arrow-callback": "warn",

      // Let TypeScript handle these
      "no-unused-vars": "off",
      "no-undef": "off",

      // Avoid common mistakes
      "no-duplicate-imports": "error",
      "no-template-curly-in-string": "warn",
      "require-await": "warn",
    },
  },

  // Prettier config - MUST BE LAST to disable conflicting rules
  prettierConfig,
];

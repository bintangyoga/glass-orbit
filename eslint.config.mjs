import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["**/dist/", "packages/cli/skill/"] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ["packages/cli/registry/**", "packages/docs/src/**"],
    languageOptions: { globals: globals.browser },
    plugins: { "react-hooks": reactHooks },
    // The other rules of this plugin are for React Compiler, which nothing here uses
    rules: { "react-hooks/rules-of-hooks": "error", "react-hooks/exhaustive-deps": "error" },
  },
  {
    files: ["packages/cli/{src,scripts}/**", "packages/docs/scripts/**", "packages/docs/*.{js,ts}"],
    languageOptions: { globals: globals.node },
  },
  {
    // The tests bring their own small DOM
    files: ["packages/docs/tests/**"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { "@typescript-eslint/no-this-alias": "off", "@typescript-eslint/no-unused-expressions": "off" },
  },
  {
    rules: {
      // A name taken out of the props so it is not passed on is fine
      "@typescript-eslint/no-unused-vars": ["error", { ignoreRestSiblings: true }],
      // interface ButtonProps extends BaseProps {} gives a component's props a name
      "@typescript-eslint/no-empty-object-type": ["error", { allowInterfaces: "with-single-extends" }],
    },
  }
);

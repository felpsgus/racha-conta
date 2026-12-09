import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "dist/",
      "node_modules/",
      ".claude/",
      "specs/",
      "docs/",
      "**/*.md",
    ],
  },
  tseslint.configs.recommended,
);

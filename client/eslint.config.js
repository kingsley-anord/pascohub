import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [js.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: {
      globals: { ...globals.browser, __SCHOOL_LOGOS__: 'readonly' }, // made in vite.config.js
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  { files: ['*.config.js', 'theme-tags.js'], languageOptions: { globals: globals.node } },
]);

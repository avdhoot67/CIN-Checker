import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: ['dist', 'coverage', 'node_modules', 'ai-chats', 'scripts'],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  jsxA11y.flatConfigs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: {
        ...globals.browser,
        ...globals.es2022,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
          message: 'dangerouslySetInnerHTML is forbidden to prevent XSS.',
        },
        {
          selector: 'JSXAttribute[name.name="style"]',
          message:
            'Inline JSX style attributes are disallowed under strict style-src CSP; use CSS Modules.',
        },
      ],
    },
  },
  {
    files: [
      'src/types/**/*.ts',
      'src/data/**/*.ts',
      'src/validators/**/*.ts',
      'src/services/**/*.ts',
      'src/utils/date.ts',
      'src/utils/normalize.ts',
      'src/utils/parseBatchInput.ts',
      'src/utils/csvSerialize.ts',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react-dom',
                'react/*',
                '*.css',
                '../components/*',
                '../features/*',
                '../utils/browserDownload*',
              ],
              message:
                'Pure domain modules must remain free of React, CSS, and browser DOM adapters.',
            },
          ],
        },
      ],
    },
  },
  eslintConfigPrettier,
);

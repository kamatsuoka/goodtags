const reactNativeConfig = require('@react-native/eslint-config/flat')
const prettierConfig = require('eslint-config-prettier/flat')
const prettierPlugin = require('eslint-plugin-prettier')

const maxLen = [
  'warn',
  {
    code: 100,
    ignoreUrls: true,
    ignoreRegExpLiterals: true,
    ignoreComments: false,
  },
]

module.exports = [
  {
    // Matches .eslintignore's gitignore-style patterns and ESLint 8's default of
    // skipping dot-folders.
    ignores: ['**/__mocks__/', '**/e2e/', '.*/'],
  },
  ...reactNativeConfig,
  // Turn off formatting rules that conflict with Prettier (after the RN config,
  // like `extends: ['@react-native', 'prettier']` did).
  prettierConfig,
  {
    plugins: { prettier: prettierPlugin },
    rules: {
      'prettier/prettier': 'error',
      'react/react-in-jsx-scope': 'off',
      'prefer-const': 'error',
      'max-len': maxLen,
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-shadow': 'error',
      'linebreak-style': 'off',
      'no-shadow': 'off',
      'no-undef': 'off',
      semi: ['error', 'never'],
    },
  },
]

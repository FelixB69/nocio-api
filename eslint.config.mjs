import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const restrict = (group, message) => ({
  'no-restricted-imports': ['error', { patterns: [{ group, message }] }],
});

export default defineConfig(
  globalIgnores(['dist/', 'coverage/', 'eslint.config.mjs']),
  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  { languageOptions: { parserOptions: { projectService: true } } },
  {
    rules: {
      // Nest modules are empty classes; ports are async even when an adapter is not.
      '@typescript-eslint/no-extraneous-class': 'off',
      '@typescript-eslint/require-await': 'off',
    },
  },
  {
    files: ['src/**/domain/**/*.ts'],
    ignores: ['src/**/__tests/**'],
    rules: restrict(
      [
        '@nestjs/*',
        'typeorm*',
        'class-*',
        '**/application/**',
        '**/infrastructure/**',
        '**/presentation/**',
      ],
      'The domain depends on nothing but itself.',
    ),
  },
  {
    files: ['src/**/application/**/*.ts'],
    ignores: ['src/**/__tests/**'],
    rules: restrict(
      ['typeorm*', '@nestjs/typeorm', '**/infrastructure/**', '**/presentation/**'],
      'The application layer reaches the outside through ports.',
    ),
  },
  prettier,
);

import ts from 'typescript-eslint'
import vue from 'eslint-plugin-vue'

const restricted = (patterns) => ['error', { patterns }]

export default [
  { ignores: ['**/dist/**', '**/generated/**', '**/openapi.d.ts'] },
  ...ts.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: ts.parser } },
    rules: { 'vue/multi-word-component-names': 'off' },
  },
  {
    files: ['apps/mp-weixin/src/**/*.{ts,vue}', 'packages/shared/**/*.ts'],
    rules: {
      'no-restricted-imports': restricted([
        '@repo/server', '@repo/server/**', '**/server/**', '@nestjs/**',
        '@prisma/**', 'node:*', '@repo/mp-weixin', '**/mp-weixin/**',
      ]),
    },
  },
  {
    files: ['apps/server/**/*.ts'],
    rules: { 'no-restricted-imports': restricted(['@repo/mp-weixin', '**/mp-weixin/**']) },
  },
]

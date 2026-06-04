import tsPlugin from '@typescript-eslint/eslint-plugin'
import tsParser from '@typescript-eslint/parser'
import prettierConfig from 'eslint-config-prettier'

export default [
	{
		files: ['**/*.{ts,tsx}'],
		plugins: {
			'@typescript-eslint': tsPlugin,
		},
		languageOptions: {
			parser: tsParser,
		},
		rules: {
			...tsPlugin.configs.recommended.rules,
			'@typescript-eslint/no-unused-vars': [
				'warn',
				{
					argsIgnorePattern: '^_',
					varsIgnorePattern: '^_',
					caughtErrorsIgnorePattern: '^_',
				},
			],
			'@typescript-eslint/no-explicit-any': 'warn',
			'no-console': 'warn',
		},
		ignores: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/labs/**'],
	},
	prettierConfig,
]

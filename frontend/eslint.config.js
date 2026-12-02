// Configuración de ESLint para Vue 3 + TypeScript. Prettier se encarga del formato.
import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import eslintConfigPrettier from 'eslint-config-prettier'

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'public'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  pluginVue.configs['flat/recommended'],
  {
    // Pruebas de extremo a extremo: son scripts de Node que también leen la página del navegador.
    files: ['pruebas/e2e/**/*.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // Los componentes base de la interfaz tienen nombres de una palabra (Avatar, Modal, Tarjeta...),
    // porque así están definidos en la guía del proyecto (Módulo 7). Esta excepción solo aplica a componentes/ui/.
    files: ['src/componentes/ui/**/*.vue'],
    rules: { 'vue/multi-word-component-names': 'off' },
  },
  {
    files: ['**/*.ts', '**/*.vue'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  eslintConfigPrettier,
)

import { mergeConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

const resolveFromRoot = (relativePath) =>
  fileURLToPath(new URL(relativePath, import.meta.url))

/** @type { import('@storybook/vue3-vite').StorybookConfig } */
const config = {
  stories: ['../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-links', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/vue3-vite',
    options: {},
  },
  docs: {
    autodocs: 'tag',
  },
  async viteFinal(config) {
    return mergeConfig(config, {
      plugins: [vue()],
      resolve: {
        extensions: ['.js', '.jsx', '.ts', '.tsx', '.json', '.vue'],
        alias: {
          src: resolveFromRoot('../src'),
          components: resolveFromRoot('../src/components'),
          composables: resolveFromRoot('../src/composables'),
          config: resolveFromRoot('../src/config'),
          boot: resolveFromRoot('../src/boot'),
          stores: resolveFromRoot('../src/stores'),
          utils: resolveFromRoot('../src/utils'),
          assets: resolveFromRoot('../src/assets'),
        },
      },
    })
  },
}

export default config

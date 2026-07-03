import { mergeConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

/** @type { import('@storybook/vue3-vite').StorybookConfig } */
const config = {
  stories: ['../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-links',
    '@storybook/addon-a11y',
  ],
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
          src: path.resolve(__dirname, '../src'),
          components: path.resolve(__dirname, '../src/components'),
          composables: path.resolve(__dirname, '../src/composables'),
          config: path.resolve(__dirname, '../src/config'),
          boot: path.resolve(__dirname, '../src/boot'),
          stores: path.resolve(__dirname, '../src/stores'),
          utils: path.resolve(__dirname, '../src/utils'),
          assets: path.resolve(__dirname, '../src/assets'),
        },
      },
    })
  },
}

export default config

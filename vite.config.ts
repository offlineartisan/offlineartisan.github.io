import {reactRouter} from '@react-router/dev/vite';
import {defineConfig} from 'vite';

import {wysiwygPlugin} from './scripts/wysiwyg/plugin.ts';

export default defineConfig({
  plugins: [wysiwygPlugin(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    assetsInlineLimit: 0,
  },
});

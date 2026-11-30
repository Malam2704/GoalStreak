import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()],
  // host: true lets your phone open the dev server over the same Wi-Fi.
  server: { host: true },
})

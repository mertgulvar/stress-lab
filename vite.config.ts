import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
// base './' : herhangi bir alt klasörde de çalışsın
export default defineConfig({base:'./',plugins:[react()],build:{target:'es2022',assetsInlineLimit:0,chunkSizeWarningLimit:900}})

import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {ceviri} from './dil/eklenti.ts'
import {cevrimdisi} from './arac/cevrimdisi.ts'
// base './' : herhangi bir alt klasörde de çalışsın
export default defineConfig({base:'./',plugins:[ceviri(),react(),cevrimdisi()],build:{target:'es2022',assetsInlineLimit:0,chunkSizeWarningLimit:900}})

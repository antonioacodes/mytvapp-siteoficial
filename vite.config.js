import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

export default defineConfig({
  plugins: [react(), {
    name: 'mytv-static-routes',
    apply: 'build',
    writeBundle({ dir }) {
      for (const route of ['teste','atualizacoes', 'baixar', 'minha-conta', 'recarregar', 'tutorial', 'suporte', 'termos', 'privacidade']) {
        mkdirSync(join(dir, route), { recursive: true })
        copyFileSync(join(dir, 'index.html'), join(dir, route, 'index.html'))
      }
    }
  }]
})

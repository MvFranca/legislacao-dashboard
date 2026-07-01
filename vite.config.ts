import { defineConfig, loadEnv } from 'vite'
import type { ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'

function transparenciaProxy(apiKey: string): Record<string, ProxyOptions> {
  return {
    '/api/transparencia': {
      target: 'https://api.portaldatransparencia.gov.br',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api\/transparencia/, ''),
      configure: (proxy) => {
        proxy.on('proxyReq', (proxyReq) => {
          if (apiKey) {
            proxyReq.setHeader('chave-api-dados', apiKey)
          }
        })
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiKey = env.VITE_PORTAL_TRANSPARENCIA_API_KEY
  const proxy = transparenciaProxy(apiKey)

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  }
})

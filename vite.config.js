import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { setupSocketServer } from './src/server/socketHandler.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'fixbuddy-socket-server',
      configureServer(server) {
        if (server.httpServer) {
          setupSocketServer(server.httpServer)
        }
      },
    },
  ],
})

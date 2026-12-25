import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

// Free times follow the device's clock. A zone with clock changes covers those days too.
process.env.TZ = 'America/New_York'

export default mergeConfig(viteConfig, defineConfig({ test: { include: ['src/**/*.test.ts'] } }))

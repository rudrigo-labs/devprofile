import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'devprofile-api',
    compatibilityDate: '2026-12-17',
    entrypoint,
    env: {
      TURSO_DATABASE_URL: bindings.secret(),
      TURSO_AUTH_TOKEN: bindings.secret(),
      API_KEY: bindings.secret(),
      JWT_SECRET: bindings.secret(),
      CLOUDINARY_CLOUD_NAME: bindings.secret(),
      CLOUDINARY_API_KEY: bindings.secret(),
      CLOUDINARY_API_SECRET: bindings.secret(),
      CLOUDINARY_APP_FOLDER: bindings.secret(),
      ALLOWED_CORS: bindings.secret()
    }
  }
})
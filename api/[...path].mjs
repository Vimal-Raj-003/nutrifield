import { createApiApp } from '../server/app.mjs'

const app = createApiApp()

export default function handler(req, res) {
  return app(req, res)
}

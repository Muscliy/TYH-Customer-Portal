import { createApp } from 'vue'

import App from './App.vue'
import { loadPortalApi } from './api'
import { portalApiKey, runtimeConfigKey } from './api/injection'
import { readRuntimeConfig } from './config'
import router from './router'
import './styles/main.css'

function renderStartupError(root: HTMLElement, error: unknown): void {
  root.textContent = ''
  const container = document.createElement('div')
  container.className = 'startup-error'
  container.setAttribute('role', 'alert')
  const heading = document.createElement('h1')
  heading.textContent = '门户无法启动'
  const detail = document.createElement('p')
  detail.textContent = error instanceof Error ? error.message : '未知错误'
  container.append(heading, detail)
  root.append(container)
}

async function bootstrap(): Promise<void> {
  const root = document.getElementById('app')
  if (!root) {
    throw new Error('缺少挂载节点 #app')
  }
  try {
    const config = readRuntimeConfig()
    const api = await loadPortalApi(config)
    const app = createApp(App)
    app.use(router)
    app.provide(portalApiKey, api)
    app.provide(runtimeConfigKey, config)
    app.mount(root)
  } catch (error) {
    renderStartupError(root, error)
  }
}

void bootstrap()

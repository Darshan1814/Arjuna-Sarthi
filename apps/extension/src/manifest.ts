import { defineManifest } from '@crxjs/vite-plugin'

export default defineManifest({
  manifest_version: 3,
  name: 'Arjuna Sarthi',
  short_name: 'Arjuna Sarthi',
  description: 'AI-Powered Industrial Safety Intelligence Companion',
  version: '1.0.0',
  action: {
    default_popup: 'index.html',
  },
  side_panel: {
    default_path: 'sidepanel.html'
  },
  permissions: [
    'storage',
    'sidePanel',
    'alarms',
    'activeTab'
  ],
  host_permissions: [
    '*://localhost:*/*',
    '*://*.supabase.co/*'
  ],
  content_scripts: [
    {
      matches: ['<all_urls>'],
      js: ['src/content/orbit-overlay.tsx']
    }
  ],
  background: {
    service_worker: 'src/background/service-worker.ts',
    type: 'module'
  }
})

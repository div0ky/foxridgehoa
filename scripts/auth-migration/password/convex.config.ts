import { defineComponent } from 'convex/server'

// Mounted only for the import. The official password component takes over
// this exact component path and schema on the final deploy.
export default defineComponent('authPassword')

import type { NextConfig } from 'next'

// static HTML in out/, deployable to any host like the old Vite dist/
const nextConfig: NextConfig = { output: 'export' }

export default nextConfig

/** @type {import('next').NextConfig} */
const path = require('path');

const nextConfig = {
  reactStrictMode: true,
  
  // Explicitly disable export mode and basePath from external calculator
  output: 'standalone',
  basePath: '',
  
  // Disable image optimization that might conflict with external calculator
  images: {
    unoptimized: true,
    domains: ['runescape.wiki', 'oldschool.runescape.wiki'],
  },
  
  webpack: (config) => {
    // TEMPORARY FIX: Submodule has incorrect import path in PlayerContainer.tsx
    // This should be removed when the submodule fixes the import from 
    // 'src/app/components/player/WikiSyncButton' to '@/app/components/player/WikiSyncButton'
    // Issue: Line 8 in externals/osrs-dps-calc/src/app/components/player/PlayerContainer.tsx
    config.resolve.alias['src/app/components/player/WikiSyncButton'] = 
      path.resolve(__dirname, 'externals/osrs-dps-calc/src/app/components/player/WikiSyncButton.tsx');
    
    // FIX: Comprehensive webpack alias for all @/* paths to resolve import issues
    // This ensures that all @/* imports from the submodule work correctly at runtime
    config.resolve.alias['@'] = path.resolve(__dirname, 'externals/osrs-dps-calc/src');
    
    return config;
  }
}

module.exports = nextConfig
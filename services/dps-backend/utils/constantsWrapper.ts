/**
 * Constants wrapper to fix import issues with the submodule
 * This file provides a safe way to access constants from the osrs-dps-calc submodule
 */

let constantsCache: any = null;

export function getConstants() {
  if (constantsCache) {
    return constantsCache;
  }
  
  try {
    // Load constants using absolute path to avoid tsconfig path mapping issues
    const constantsPath = require.resolve('../externals/osrs-dps-calc/src/lib/constants');
    constantsCache = require(constantsPath);
    return constantsCache;
  } catch (error) {
    console.error('Failed to load constants:', error);
    return {};
  }
}

export function getAlwaysMaxHitMonsters() {
  const constants = getConstants();
  return constants.ALWAYS_MAX_HIT_MONSTERS || {
    melee: [],
    ranged: [],
    magic: []
  };
}

/**
 * Patches the global require cache to ensure constants are available
 */
export function ensureConstantsAvailable() {
  try {
    const constants = getConstants();
    
    if (constants.ALWAYS_MAX_HIT_MONSTERS) {
      // Inject into global scope for the submodule to access
      (global as any).ALWAYS_MAX_HIT_MONSTERS = constants.ALWAYS_MAX_HIT_MONSTERS;
      
      // Also try to patch the module cache for the path the submodule is trying to use
      const Module = require('module');
      const originalResolve = Module._resolveFilename;
      
      Module._resolveFilename = function(request: string, parent: any, isMain: boolean) {
        // Intercept requests for the constants module and redirect to our cached version
        if (request.includes('@/lib/constants') || request.includes('lib/constants')) {
          const constantsPath = require.resolve('../externals/osrs-dps-calc/src/lib/constants');
          return constantsPath;
        }
        return originalResolve.call(this, request, parent, isMain);
      };
      
      console.log('Constants patching completed');
      return true;
    }
  } catch (error) {
    console.error('Failed to patch constants:', error);
  }
  
  return false;
}
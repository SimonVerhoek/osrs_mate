/**
 * Constants bridge to inject missing constants into the submodule's execution context
 * This solves the ES6 import issue without modifying the submodule
 */

let constantsCache: any = null;

/**
 * Load constants directly from submodule using require (bypasses ES6 import issues)
 */
function loadConstants() {
  if (constantsCache) {
    return constantsCache;
  }

  try {
    const constantsPath = require.resolve('../externals/osrs-dps-calc/src/lib/constants');
    constantsCache = require(constantsPath);
    return constantsCache;
  } catch (error) {
    console.warn('Failed to load constants from submodule:', error.message);
    return {};
  }
}

/**
 * Inject constants into the global scope for the submodule to access
 * This is safe because it only adds missing constants that should exist
 */
export function injectConstants(): boolean {
  try {
    const constants = loadConstants();
    
    // Only inject if constants are successfully loaded
    if (constants.ALWAYS_MAX_HIT_MONSTERS && constants.GUARANTEED_ACCURACY_MONSTERS && constants.ONE_HIT_MONSTERS) {
      // Inject into global scope (used by webpack at runtime)
      (global as any).ALWAYS_MAX_HIT_MONSTERS = constants.ALWAYS_MAX_HIT_MONSTERS;
      (global as any).GUARANTEED_ACCURACY_MONSTERS = constants.GUARANTEED_ACCURACY_MONSTERS;
      (global as any).ONE_HIT_MONSTERS = constants.ONE_HIT_MONSTERS;
      
      // Also inject other constants that might be needed
      (global as any).IMMUNE_TO_MAGIC_DAMAGE_NPC_IDS = constants.IMMUNE_TO_MAGIC_DAMAGE_NPC_IDS;
      (global as any).IMMUNE_TO_MELEE_DAMAGE_NPC_IDS = constants.IMMUNE_TO_MELEE_DAMAGE_NPC_IDS;
      (global as any).IMMUNE_TO_RANGED_DAMAGE_NPC_IDS = constants.IMMUNE_TO_RANGED_DAMAGE_NPC_IDS;
      
      return true;
    }
  } catch (error) {
    console.warn('Constants injection failed:', error.message);
  }
  
  return false;
}

/**
 * Get specific constants for fallback implementations
 */
export function getConstants() {
  return loadConstants();
}

/**
 * Check if constants are available in the global scope
 */
export function areConstantsAvailable(): boolean {
  return !!(global as any).ALWAYS_MAX_HIT_MONSTERS && 
         !!(global as any).GUARANTEED_ACCURACY_MONSTERS && 
         !!(global as any).ONE_HIT_MONSTERS;
}
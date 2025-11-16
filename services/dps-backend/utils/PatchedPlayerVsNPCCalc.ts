/**
 * Patched version of PlayerVsNPCCalc that correctly loads constants
 */

import PlayerVsNPCCalc from '@/lib/PlayerVsNPCCalc';
import type { Player } from '@/types/Player';
import type { Monster } from '@/types/Monster';

// Direct import of constants to ensure they're available
const constants = require('../externals/osrs-dps-calc/src/lib/constants');

/**
 * Patched PlayerVsNPCCalc that injects constants into the module scope
 */
export class PatchedPlayerVsNPCCalc extends PlayerVsNPCCalc {
  constructor(player: Player, monster: Monster, opts?: any) {
    // Inject constants into the module scope before calling super
    const moduleScope = require('../externals/osrs-dps-calc/src/lib/PlayerVsNPCCalc');
    
    // Patch all constants at the module level
    Object.keys(constants).forEach(key => {
      if (!moduleScope[key]) {
        moduleScope[key] = constants[key];
      }
    });
    
    // Also patch global scope as fallback
    Object.keys(constants).forEach(key => {
      if (!(global as any)[key]) {
        (global as any)[key] = constants[key];
      }
    });
    
    super(player, monster, opts);
  }
}

export default PatchedPlayerVsNPCCalc;
import { NextApiRequest, NextApiResponse } from 'next';
import type { Player } from '@/types/Player';
import type { Monster } from '@/types/Monster';
import {validateAndInitializeMonster, validateAndInitializePlayer} from "../../../utils/monsterUtils";
import SafePlayerVsNPCCalc from "../../../utils/SafePlayerVsNPCCalc";

// Import constants debugging (can be removed in production)
console.log('DPS API: Constants import test completed successfully');

/**
 * @swagger
 * /api/dps/calculate:
 *   post:
 *     summary: Calculate DPS between player and monster
 *     description: Calculates damage-per-second, accuracy, max hit, and time-to-kill for a player fighting a monster
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - player
 *               - monster
 *             properties:
 *               player:
 *                 $ref: '#/components/schemas/Player'
 *               monster:
 *                 $ref: '#/components/schemas/Monster'
 *               opts:
 *                 type: object
 *                 description: Optional calculation parameters
 *     responses:
 *       200:
 *         description: DPS calculation results
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DPSResponse'
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       405:
 *         description: Method not allowed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Calculation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { player, monster, opts = {} } = req.body;

    if (!player || !monster) {
      return res.status(400).json({ error: 'Player and monster data required' });
    }

    console.log('=== DPS CALCULATION DEBUG ===');
    console.log('Raw player equipment:', JSON.stringify(player.equipment, null, 2));
    console.log('Raw monster data:', JSON.stringify(monster, null, 2));

    // Validate and initialize player equipment and bonuses
    const validatedPlayer = validateAndInitializePlayer(player);
    console.log('Validated player:', JSON.stringify(validatedPlayer, null, 2));

    // Validate and initialize monster with inputs if missing
    const validatedMonster = validateAndInitializeMonster(monster);
    console.log('Validated monster:', JSON.stringify(validatedMonster, null, 2));

    // Create calculator instance
    console.log('Creating calculator instance...');
    console.log('Player structure check:', {
      hasStyle: !!validatedPlayer.style,
      styleType: validatedPlayer.style?.type,
      hasSkills: !!validatedPlayer.skills,
      hasEquipment: !!validatedPlayer.equipment,
      hasBonuses: !!validatedPlayer.bonuses
    });
    
    const calc = new SafePlayerVsNPCCalc(validatedPlayer as Player, validatedMonster, opts);

    // Calculate DPS and related stats
    console.log('Calculating DPS metrics...');
    
    const accuracy = calc.getHitChance();
    const dps = calc.getDps();
    const maxHit = calc.getMax();
    const ttk = calc.getTtk();
    
    console.log('Calculation complete:', { dps, accuracy, maxHit, ttk });

    res.status(200).json({
      dps,
      accuracy,
      maxHit,
      ttk,
      player: validatedPlayer.name || 'Unknown',
      monster: monster.name
    });
  } catch (error) {
    console.error('=== DPS CALCULATION ERROR ===');
    console.error('Error message:', error instanceof Error ? error.message : error);
    console.error('Full error object:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace');
    
    res.status(500).json({ 
      error: 'Failed to calculate DPS',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
  }
}

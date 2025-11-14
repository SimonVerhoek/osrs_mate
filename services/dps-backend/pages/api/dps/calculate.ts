import { NextApiRequest, NextApiResponse } from 'next';
import PlayerVsNPCCalc from '@/lib/PlayerVsNPCCalc';
import type { Player } from '@/types/Player';
import type { Monster } from '@/types/Monster';
import { validateAndInitializeMonster } from '../../utils/monsterUtils';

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

    // Validate and initialize monster with inputs if missing
    const validatedMonster = validateAndInitializeMonster(monster);

    // Create calculator instance
    const calc = new PlayerVsNPCCalc(player as Player, validatedMonster, opts);

    // Calculate DPS and related stats
    const dps = calc.getDps();
    const accuracy = calc.getHitChance();
    const maxHit = calc.getMax();
    const ttk = calc.getTtk();

    res.status(200).json({
      dps,
      accuracy,
      maxHit,
      ttk,
      player: player.name || 'Unknown',
      monster: monster.name
    });
  } catch (error) {
    console.error('DPS calculation error:', error);
    res.status(500).json({ 
      error: 'Failed to calculate DPS',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
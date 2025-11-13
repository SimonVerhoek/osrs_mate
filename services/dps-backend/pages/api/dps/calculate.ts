import { NextApiRequest, NextApiResponse } from 'next';
import PlayerVsNPCCalc from '@/lib/PlayerVsNPCCalc';
import type { Player } from '@/types/Player';
import type { Monster } from '@/types/Monster';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { player, monster, opts = {} } = req.body;

    if (!player || !monster) {
      return res.status(400).json({ error: 'Player and monster data required' });
    }

    // Create calculator instance
    const calc = new PlayerVsNPCCalc(player as Player, monster as Monster, opts);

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
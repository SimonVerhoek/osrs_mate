import { NextApiRequest, NextApiResponse } from 'next';
import { getMonsterAttributes } from '../../../utils/monsterUtils';

/**
 * @swagger
 * /api/monster/attributes:
 *   get:
 *     summary: Get available monster attributes
 *     description: Returns a list of all available monster attributes that can be used for filtering
 *     responses:
 *       200:
 *         description: List of monster attributes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 attributes:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["demon", "dragon", "undead", "kalphite", "fiery"]
 *       405:
 *         description: Method not allowed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const attributes = getMonsterAttributes();
    
    res.status(200).json({
      attributes
    });
  } catch (error) {
    console.error('Get monster attributes error:', error);
    res.status(500).json({
      error: 'Failed to get monster attributes',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
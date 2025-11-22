import { NextApiRequest, NextApiResponse } from 'next';
import { getMonsterById } from '../../../utils/monsterUtils';

/**
 * @swagger
 * /api/monster/{id}:
 *   get:
 *     summary: Get monster by ID
 *     description: Returns a single monster by its unique ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Monster ID
 *     responses:
 *       200:
 *         description: Monster details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Monster'
 *       400:
 *         description: Invalid ID parameter
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Monster not found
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
    const { id } = req.query;

    // Validate ID parameter
    if (!id || Array.isArray(id)) {
      return res.status(400).json({ error: 'Invalid or missing ID parameter' });
    }

    const monsterId = parseInt(id);
    if (isNaN(monsterId)) {
      return res.status(400).json({ error: 'ID must be a valid number' });
    }

    // Get monster by ID
    const monster = getMonsterById(monsterId);

    if (!monster) {
      return res.status(404).json({ error: 'Monster not found' });
    }

    res.status(200).json(monster);
  } catch (error) {
    console.error('Get monster by ID error:', error);
    res.status(500).json({
      error: 'Failed to get monster',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

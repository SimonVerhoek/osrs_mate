import { NextApiRequest, NextApiResponse } from 'next';
import { getEquipmentCategories } from '../../../utils/equipmentUtils';

/**
 * @swagger
 * /api/equipment/categories:
 *   get:
 *     summary: Get available equipment categories
 *     description: Returns a list of all available equipment categories that can be used for filtering
 *     responses:
 *       200:
 *         description: List of equipment categories
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 categories:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["weapons", "armour", "ammunition", "tools"]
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
    const categories = getEquipmentCategories();
    
    res.status(200).json({
      categories
    });
  } catch (error) {
    console.error('Get equipment categories error:', error);
    res.status(500).json({
      error: 'Failed to get equipment categories',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
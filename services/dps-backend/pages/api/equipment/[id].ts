import { NextApiRequest, NextApiResponse } from 'next';
import { getEquipmentById } from '../../../utils/equipmentUtils';

/**
 * @swagger
 * /api/equipment/{id}:
 *   get:
 *     summary: Get equipment by ID
 *     description: Returns a single equipment piece by its unique ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Equipment ID
 *     responses:
 *       200:
 *         description: Equipment details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Equipment'
 *       400:
 *         description: Invalid ID parameter
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Equipment not found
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

    const equipmentId = parseInt(id);
    if (isNaN(equipmentId)) {
      return res.status(400).json({ error: 'ID must be a valid number' });
    }

    // Get equipment by ID
    const equipment = getEquipmentById(equipmentId);

    if (!equipment) {
      return res.status(404).json({ error: 'Equipment not found' });
    }

    res.status(200).json(equipment);
  } catch (error) {
    console.error('Get equipment by ID error:', error);
    res.status(500).json({
      error: 'Failed to get equipment',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

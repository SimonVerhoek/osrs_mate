import { NextApiRequest, NextApiResponse } from 'next';
import { searchEquipment } from '../../../utils/equipmentUtils';

/**
 * @swagger
 * /api/equipment:
 *   get:
 *     summary: Get list of all equipment
 *     description: Returns a paginated list of equipment with optional filtering
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filter equipment by name (partial match)
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by equipment category
 *       - in: query
 *         name: slot
 *         schema:
 *           type: string
 *         description: Filter by equipment slot
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Number of equipment pieces per page
 *     responses:
 *       200:
 *         description: List of equipment with pagination
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Equipment'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       400:
 *         description: Invalid query parameters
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
    const { name, category, slot, page, limit } = req.query;

    // Build search parameters
    const searchParams: any = {};

    if (name) {
      searchParams.name = Array.isArray(name) ? name[0] : name;
    }

    if (category) {
      searchParams.category = Array.isArray(category) ? category[0] : category;
    }

    if (slot) {
      searchParams.slot = Array.isArray(slot) ? slot[0] : slot;
    }

    if (page) {
      const pageNum = parseInt(Array.isArray(page) ? page[0] : page);
      if (isNaN(pageNum) || pageNum < 1) {
        return res.status(400).json({ error: 'Invalid page parameter' });
      }
      searchParams.page = pageNum;
    }

    if (limit) {
      const limitNum = parseInt(Array.isArray(limit) ? limit[0] : limit);
      if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
        return res.status(400).json({ error: 'Invalid limit parameter (1-100)' });
      }
      searchParams.limit = limitNum;
    }

    // Search equipment with pagination
    const result = searchEquipment(searchParams);

    res.status(200).json(result);
  } catch (error) {
    console.error('Equipment search error:', error);
    res.status(500).json({
      error: 'Failed to search equipment',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

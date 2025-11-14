import { NextApiRequest, NextApiResponse } from 'next';
import { searchMonsters } from '../../../utils/monsterUtils';

/**
 * @swagger
 * /api/monster:
 *   get:
 *     summary: Get list of all monsters
 *     description: Returns a paginated list of monsters with optional filtering
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filter monsters by name (partial match)
 *       - in: query
 *         name: combat_level_min
 *         schema:
 *           type: integer
 *         description: Minimum combat level
 *       - in: query
 *         name: combat_level_max
 *         schema:
 *           type: integer
 *         description: Maximum combat level
 *       - in: query
 *         name: attributes
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *         description: Filter by monster attributes (comma-separated)
 *       - in: query
 *         name: style
 *         schema:
 *           type: string
 *         description: Filter by combat style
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
 *         description: Number of monsters per page
 *     responses:
 *       200:
 *         description: List of monsters with pagination
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Monster'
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
    const {
      name,
      combat_level_min,
      combat_level_max,
      attributes,
      style,
      page,
      limit
    } = req.query;

    // Validate and parse parameters
    const searchParams: any = {};

    if (name) {
      searchParams.name = Array.isArray(name) ? name[0] : name;
    }

    if (combat_level_min) {
      const min = parseInt(Array.isArray(combat_level_min) ? combat_level_min[0] : combat_level_min);
      if (isNaN(min) || min < 0) {
        return res.status(400).json({ error: 'Invalid combat_level_min parameter' });
      }
      searchParams.combat_level_min = min;
    }

    if (combat_level_max) {
      const max = parseInt(Array.isArray(combat_level_max) ? combat_level_max[0] : combat_level_max);
      if (isNaN(max) || max < 0) {
        return res.status(400).json({ error: 'Invalid combat_level_max parameter' });
      }
      searchParams.combat_level_max = max;
    }

    if (attributes) {
      const attrString = Array.isArray(attributes) ? attributes[0] : attributes;
      searchParams.attributes = attrString.split(',').map((attr: string) => attr.trim());
    }

    if (style) {
      searchParams.style = Array.isArray(style) ? style[0] : style;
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

    // Search monsters with pagination
    const result = searchMonsters(searchParams);

    res.status(200).json(result);
  } catch (error) {
    console.error('Monster search error:', error);
    res.status(500).json({ 
      error: 'Failed to search monsters',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
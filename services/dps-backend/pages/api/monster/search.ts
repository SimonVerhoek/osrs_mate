import { NextApiRequest, NextApiResponse } from 'next';
import { searchMonsters } from '../../../utils/monsterUtils';

/**
 * @swagger
 * /api/monster/search:
 *   get:
 *     summary: Advanced monster search
 *     description: Search monsters with advanced filtering options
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
 *           type: string
 *         description: Comma-separated list of monster attributes
 *       - in: query
 *         name: style
 *         schema:
 *           type: string
 *         description: Combat style (stab, slash, crush, magic, ranged)
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Results per page
 *     responses:
 *       200:
 *         description: Search results with pagination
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
 *         description: Invalid search parameters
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
 *         description: Search error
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

    // Build search parameters
    const searchParams: any = {};

    if (name) {
      if (Array.isArray(name)) {
        return res.status(400).json({ error: 'Name parameter must be a single value' });
      }
      searchParams.name = name;
    }

    if (combat_level_min) {
      const min = parseInt(Array.isArray(combat_level_min) ? combat_level_min[0] : combat_level_min);
      if (isNaN(min) || min < 0) {
        return res.status(400).json({ error: 'combat_level_min must be a non-negative number' });
      }
      searchParams.combat_level_min = min;
    }

    if (combat_level_max) {
      const max = parseInt(Array.isArray(combat_level_max) ? combat_level_max[0] : combat_level_max);
      if (isNaN(max) || max < 0) {
        return res.status(400).json({ error: 'combat_level_max must be a non-negative number' });
      }
      searchParams.combat_level_max = max;
    }

    // Validate combat level range
    if (searchParams.combat_level_min && searchParams.combat_level_max) {
      if (searchParams.combat_level_min > searchParams.combat_level_max) {
        return res.status(400).json({ error: 'combat_level_min cannot be greater than combat_level_max' });
      }
    }

    if (attributes) {
      if (Array.isArray(attributes)) {
        return res.status(400).json({ error: 'Attributes parameter must be a comma-separated string' });
      }
      const attrList = attributes.split(',').map((attr: string) => attr.trim()).filter(Boolean);
      if (attrList.length === 0) {
        return res.status(400).json({ error: 'Invalid attributes format' });
      }
      searchParams.attributes = attrList;
    }

    if (style) {
      if (Array.isArray(style)) {
        return res.status(400).json({ error: 'Style parameter must be a single value' });
      }
      const validStyles = ['stab', 'slash', 'crush', 'magic', 'ranged'];
      if (!validStyles.includes(style.toLowerCase())) {
        return res.status(400).json({
          error: 'Invalid style. Must be one of: ' + validStyles.join(', ')
        });
      }
      searchParams.style = style.toLowerCase();
    }

    if (page) {
      const pageNum = parseInt(Array.isArray(page) ? page[0] : page);
      if (isNaN(pageNum) || pageNum < 1) {
        return res.status(400).json({ error: 'Page must be a positive number' });
      }
      searchParams.page = pageNum;
    }

    if (limit) {
      const limitNum = parseInt(Array.isArray(limit) ? limit[0] : limit);
      if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
        return res.status(400).json({ error: 'Limit must be between 1 and 100' });
      }
      searchParams.limit = limitNum;
    }

    // Perform search
    const results = searchMonsters(searchParams);

    res.status(200).json(results);
  } catch (error) {
    console.error('Monster search error:', error);
    res.status(500).json({
      error: 'Search failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

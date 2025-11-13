import { NextApiRequest, NextApiResponse } from 'next';

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check endpoint
 *     description: Returns the health status of the DPS backend service
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 service:
 *                   type: string
 *                   example: dps-backend
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({ 
    status: 'ok',
    service: 'dps-backend',
    timestamp: new Date().toISOString()
  });
}
import { NextApiRequest, NextApiResponse } from 'next';

// API documentation endpoint
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({
    service: 'OSRS DPS Backend API',
    version: '1.0.0',
    description: 'API-only service for OSRS DPS calculations',
    endpoints: {
      health: {
        method: 'GET',
        path: '/api/health',
        description: 'Health check endpoint'
      },
      calculate: {
        method: 'POST', 
        path: '/api/dps/calculate',
        description: 'Calculate DPS for player vs monster',
        bodyExample: {
          player: {
            name: 'Test Player',
            skills: { atk: 99, str: 99, def: 99 },
            equipment: {},
            prayers: [],
            style: { name: 'Accurate' }
          },
          monster: {
            id: 415,
            name: 'Abyssal demon'
          },
          opts: {}
        }
      }
    }
  });
}
import dynamic from 'next/dynamic';
import { GetStaticProps } from 'next';
import { createSwaggerSpec } from 'next-swagger-doc';

const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false });

interface DocsPageProps {
  spec: Record<string, any>;
}

function DocsPage({ spec }: DocsPageProps) {
  return (
    <div style={{ height: '100vh', overflow: 'auto' }}>
      <SwaggerUI spec={spec} />
    </div>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  const spec = createSwaggerSpec({
    apiFolder: 'pages/api',
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'OSRS DPS Backend API',
        version: '1.0.0',
        description: 'API for calculating Old School RuneScape DPS and combat metrics'
      },
      servers: [
        {
          url: 'http://localhost:3000',
          description: 'Development server'
        }
      ],
      components: {
        schemas: {
          PlayerSkills: {
            type: 'object',
            properties: {
              atk: { type: 'number', description: 'Attack level' },
              def: { type: 'number', description: 'Defence level' },
              hp: { type: 'number', description: 'Hitpoints level' },
              magic: { type: 'number', description: 'Magic level' },
              prayer: { type: 'number', description: 'Prayer level' },
              ranged: { type: 'number', description: 'Ranged level' },
              str: { type: 'number', description: 'Strength level' },
              mining: { type: 'number', description: 'Mining level' },
              herblore: { type: 'number', description: 'Herblore level' }
            },
            required: ['atk', 'def', 'hp', 'magic', 'prayer', 'ranged', 'str', 'mining', 'herblore']
          },
          PlayerEquipment: {
            type: 'object',
            properties: {
              head: { '$ref': '#/components/schemas/EquipmentPiece' },
              cape: { '$ref': '#/components/schemas/EquipmentPiece' },
              neck: { '$ref': '#/components/schemas/EquipmentPiece' },
              ammo: { '$ref': '#/components/schemas/EquipmentPiece' },
              weapon: { '$ref': '#/components/schemas/EquipmentPiece' },
              body: { '$ref': '#/components/schemas/EquipmentPiece' },
              shield: { '$ref': '#/components/schemas/EquipmentPiece' },
              legs: { '$ref': '#/components/schemas/EquipmentPiece' },
              hands: { '$ref': '#/components/schemas/EquipmentPiece' },
              feet: { '$ref': '#/components/schemas/EquipmentPiece' },
              ring: { '$ref': '#/components/schemas/EquipmentPiece' }
            }
          },
          EquipmentPiece: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Item name' },
              id: { type: 'number', description: 'Item ID' },
              version: { type: 'string', description: 'Item version' },
              slot: { type: 'string', description: 'Equipment slot' },
              image: { type: 'string', description: 'Item image URL' },
              speed: { type: 'number', description: 'Attack speed' },
              category: { type: 'string', description: 'Equipment category' },
              isTwoHanded: { type: 'boolean', description: 'Whether item is two-handed' }
            },
            required: ['name', 'id']
          },
          Player: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Player name' },
              skills: { '$ref': '#/components/schemas/PlayerSkills' },
              boosts: { '$ref': '#/components/schemas/PlayerSkills' },
              equipment: { '$ref': '#/components/schemas/PlayerEquipment' },
              style: {
                type: 'object',
                properties: {
                  type: { type: 'string', enum: ['stab', 'slash', 'crush', 'magic', 'ranged'] },
                  stance: { type: 'string', description: 'Combat stance' }
                }
              },
              prayers: {
                type: 'array',
                items: { type: 'string' },
                description: 'Active prayers'
              },
              spell: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  spellbook: { type: 'string', enum: ['standard', 'ancient', 'lunar', 'arceuus'] },
                  element: { type: 'string', enum: ['air', 'water', 'earth', 'fire'] }
                },
                nullable: true
              }
            },
            required: ['name', 'skills', 'equipment', 'style']
          },
          Monster: {
            type: 'object',
            properties: {
              id: { type: 'number', description: 'Monster ID' },
              name: { type: 'string', description: 'Monster name' },
              version: { type: 'string', description: 'Monster version' },
              size: { type: 'number', description: 'Monster size' },
              speed: { type: 'number', description: 'Monster attack speed' },
              skills: {
                type: 'object',
                properties: {
                  atk: { type: 'number' },
                  def: { type: 'number' },
                  hp: { type: 'number' },
                  magic: { type: 'number' },
                  ranged: { type: 'number' },
                  str: { type: 'number' }
                }
              },
              style: {
                type: 'object',
                properties: {
                  type: { type: 'string', enum: ['stab', 'slash', 'crush', 'magic', 'ranged'] },
                  stance: { type: 'string' }
                }
              },
              attributes: {
                type: 'array',
                items: { type: 'string' },
                description: 'Monster attributes (demon, dragon, undead, etc.)'
              }
            },
            required: ['id', 'name', 'size', 'speed', 'skills']
          },
          DPSResponse: {
            type: 'object',
            properties: {
              dps: { type: 'number', description: 'Damage per second' },
              accuracy: { type: 'number', description: 'Hit chance (0-1)' },
              maxHit: { type: 'number', description: 'Maximum damage' },
              ttk: { type: 'number', description: 'Time to kill in seconds' },
              player: { type: 'string', description: 'Player name' },
              monster: { type: 'string', description: 'Monster name' }
            },
            required: ['dps', 'accuracy', 'maxHit', 'ttk', 'player', 'monster']
          },
          Error: {
            type: 'object',
            properties: {
              error: { type: 'string', description: 'Error type' },
              message: { type: 'string', description: 'Error message' }
            },
            required: ['error']
          },
          Pagination: {
            type: 'object',
            properties: {
              page: { type: 'number', description: 'Current page number' },
              limit: { type: 'number', description: 'Items per page' },
              total: { type: 'number', description: 'Total number of items' },
              pages: { type: 'number', description: 'Total number of pages' }
            },
            required: ['page', 'limit', 'total', 'pages']
          },
          Equipment: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Item name' },
              id: { type: 'number', description: 'Item ID' },
              version: { type: 'string', description: 'Item version' },
              slot: { type: 'string', description: 'Equipment slot' },
              image: { type: 'string', description: 'Item image URL' },
              speed: { type: 'number', description: 'Attack speed' },
              category: { type: 'string', description: 'Equipment category' },
              isTwoHanded: { type: 'boolean', description: 'Whether item is two-handed' }
            },
            required: ['name', 'id']
          }
        }
      }
    }
  });

  return {
    props: {
      spec
    }
  };
};

export default DocsPage;
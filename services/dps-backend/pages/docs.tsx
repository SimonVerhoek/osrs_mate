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
          MonsterSkills: {
            type: 'object',
            properties: {
              atk: { type: 'number', description: 'Attack level' },
              def: { type: 'number', description: 'Defence level' },
              hp: { type: 'number', description: 'Hitpoints level' },
              magic: { type: 'number', description: 'Magic level' },
              ranged: { type: 'number', description: 'Ranged level' },
              str: { type: 'number', description: 'Strength level' }
            },
            required: ['atk', 'def', 'hp', 'magic', 'ranged', 'str']
          },
          MonsterOffensive: {
            type: 'object',
            properties: {
              atk: { type: 'number', description: 'Attack bonus' },
              magic: { type: 'number', description: 'Magic attack bonus' },
              magic_str: { type: 'number', description: 'Magic strength bonus' },
              ranged: { type: 'number', description: 'Ranged attack bonus' },
              ranged_str: { type: 'number', description: 'Ranged strength bonus' },
              str: { type: 'number', description: 'Strength bonus' }
            },
            required: ['atk', 'magic', 'magic_str', 'ranged', 'ranged_str', 'str']
          },
          MonsterDefensive: {
            type: 'object',
            properties: {
              flat_armour: { type: 'number', description: 'Flat armour bonus' },
              stab: { type: 'number', description: 'Stab defence bonus' },
              slash: { type: 'number', description: 'Slash defence bonus' },
              crush: { type: 'number', description: 'Crush defence bonus' },
              magic: { type: 'number', description: 'Magic defence bonus' },
              ranged: { type: 'number', description: 'Ranged defence bonus' },
              heavy: { type: 'number', description: 'Heavy defence bonus' },
              standard: { type: 'number', description: 'Standard defence bonus' },
              light: { type: 'number', description: 'Light defence bonus' }
            },
            required: ['flat_armour', 'stab', 'slash', 'crush', 'magic', 'ranged', 'heavy', 'standard', 'light']
          },
          MonsterWeakness: {
            type: 'object',
            properties: {
              element: { type: 'string', description: 'Weakness element' },
              severity: { type: 'number', description: 'Weakness severity' }
            },
            required: ['element', 'severity']
          },
          MonsterImmunities: {
            type: 'object',
            properties: {
              burn: { 
                type: 'string',
                enum: ['Weak', 'Normal', 'Strong'],
                nullable: true,
                description: 'Burn immunity level'
              }
            }
          },
          MonsterInputs: {
            type: 'object',
            properties: {
              isFromCoxCm: { type: 'boolean', description: 'From Chambers of Xeric Challenge Mode' },
              toaInvocationLevel: { type: 'number', description: 'Tombs of Amascut invocation level' },
              toaPathLevel: { type: 'number', description: 'Tombs of Amascut path level' },
              partyMaxCombatLevel: { type: 'number', description: 'Max party combat level' },
              partySumMiningLevel: { type: 'number', description: 'Sum of party mining levels' },
              partyMaxHpLevel: { type: 'number', description: 'Max party HP level' },
              partySize: { type: 'number', description: 'Party size' },
              monsterCurrentHp: { type: 'number', description: 'Monster current HP' },
              defenceReductions: {
                type: 'object',
                properties: {
                  vulnerability: { type: 'boolean' },
                  accursed: { type: 'boolean' },
                  elderMaul: { type: 'number' },
                  dwh: { type: 'number' },
                  arclight: { type: 'number' },
                  emberlight: { type: 'number' },
                  bgs: { type: 'number' },
                  tonalztic: { type: 'number' },
                  seercull: { type: 'number' },
                  ayak: { type: 'number' }
                }
              },
              phase: { type: 'string', nullable: true, description: 'Monster phase' }
            }
          },
          Monster: {
            type: 'object',
            properties: {
              id: { type: 'number', description: 'Monster ID' },
              name: { type: 'string', description: 'Monster name' },
              version: { type: 'string', description: 'Monster version' },
              image: { type: 'string', description: 'Monster image filename' },
              size: { type: 'number', description: 'Monster size' },
              speed: { type: 'number', description: 'Monster attack speed' },
              maxHit: { type: 'number', description: 'Monster max hit' },
              style: { type: 'string', description: 'Monster combat style' },
              skills: { '$ref': '#/components/schemas/MonsterSkills' },
              offensive: { '$ref': '#/components/schemas/MonsterOffensive' },
              defensive: { '$ref': '#/components/schemas/MonsterDefensive' },
              attributes: {
                type: 'array',
                items: { type: 'string' },
                description: 'Monster attributes (demon, dragon, undead, etc.)'
              },
              weakness: { 
                allOf: [{ '$ref': '#/components/schemas/MonsterWeakness' }],
                nullable: true
              },
              immunities: { '$ref': '#/components/schemas/MonsterImmunities' },
              inputs: { '$ref': '#/components/schemas/MonsterInputs' }
            },
            required: ['id', 'name', 'size', 'speed', 'skills', 'offensive', 'defensive', 'attributes', 'immunities', 'inputs']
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
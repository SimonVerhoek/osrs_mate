import { getMonsters, INITIAL_MONSTER_INPUTS } from '@/lib/Monsters';
import { Monster } from '@/types/Monster';
import { MonsterAttribute } from '@/enums/MonsterAttribute';

// Search parameters interface
export interface MonsterSearchParams {
  name?: string;
  combat_level_min?: number;
  combat_level_max?: number;
  attributes?: string[];
  style?: string;
  page?: number;
  limit?: number;
}

// Paginated response interface
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Get all monsters with complete Monster interface including inputs
 */
export function getCompleteMonsters(): Monster[] {
  const monsters = getMonsters(); // Returns Omit<Monster, 'inputs'>[]
  
  return monsters.map(monster => ({
    ...monster,
    inputs: { ...INITIAL_MONSTER_INPUTS } // Add missing inputs property
  }));
}

/**
 * Get a single monster by ID
 */
export function getMonsterById(id: number): Monster | undefined {
  const monsters = getCompleteMonsters();
  return monsters.find(monster => monster.id === id);
}

/**
 * Calculate combat level from monster stats (simplified)
 */
function calculateCombatLevel(monster: Monster): number {
  const { atk, def, hp, magic, ranged, str } = monster.skills;
  // Simplified combat level calculation
  return Math.floor((atk + def + hp + str + magic + ranged) / 4);
}

/**
 * Filter monsters based on search parameters
 */
export function filterMonsters(monsters: Monster[], params: MonsterSearchParams): Monster[] {
  return monsters.filter(monster => {
    // Name search (partial, case-insensitive)
    if (params.name && !monster.name.toLowerCase().includes(params.name.toLowerCase())) {
      return false;
    }
    
    // Combat level range
    const combatLevel = calculateCombatLevel(monster);
    if (params.combat_level_min && combatLevel < params.combat_level_min) return false;
    if (params.combat_level_max && combatLevel > params.combat_level_max) return false;
    
    // Attributes filter (monster must have ALL specified attributes)
    if (params.attributes && params.attributes.length > 0) {
      const hasAllAttributes = params.attributes.every(attr => 
        monster.attributes.includes(attr as MonsterAttribute)
      );
      if (!hasAllAttributes) return false;
    }
    
    // Combat style filter
    if (params.style && monster.style !== params.style) {
      return false;
    }
    
    return true;
  });
}

/**
 * Paginate results
 */
export function paginateResults<T>(items: T[], page: number, limit: number): PaginatedResponse<T> {
  const offset = (page - 1) * limit;
  const paginatedItems = items.slice(offset, offset + limit);
  
  return {
    data: paginatedItems,
    pagination: {
      page,
      limit,
      total: items.length,
      pages: Math.ceil(items.length / limit)
    }
  };
}

/**
 * Search monsters with pagination
 */
export function searchMonsters(params: MonsterSearchParams): PaginatedResponse<Monster> {
  const allMonsters = getCompleteMonsters();
  const filteredMonsters = filterMonsters(allMonsters, params);
  
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  
  return paginateResults(filteredMonsters, page, limit);
}

/**
 * Validate and initialize monster for DPS endpoint
 */
export function validateAndInitializeMonster(monster: any): Monster {
  // Validate required properties
  if (!monster?.id || !monster?.name || !monster?.skills) {
    throw new Error('Invalid monster data: missing required properties');
  }
  
  // Initialize inputs if missing
  if (!monster.inputs) {
    monster.inputs = { ...INITIAL_MONSTER_INPUTS };
  }
  
  // Ensure phase is defined (even if undefined)
  if (monster.inputs.phase === undefined) {
    monster.inputs.phase = undefined;
  }
  
  return monster as Monster;
}

/**
 * Get all available monster attributes
 */
export function getMonsterAttributes(): string[] {
  return [
    'demon', 'dragon', 'fiery', 'flying', 'golem', 'kalphite', 
    'leafy', 'penance', 'rat', 'shade', 'spectral', 'undead', 
    'vampyre_1', 'vampyre_2', 'vampyre_3', 'xerician'
  ];
}
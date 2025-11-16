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
 * Default defensive bonuses
 */
const DEFAULT_DEFENSIVE = {
  flat_armour: 0,
  stab: 0,
  slash: 0,
  crush: 0,
  magic: 0,
  ranged: 0,
  heavy: 0,
  standard: 0,
  light: 0
};

/**
 * Default offensive bonuses
 */
const DEFAULT_OFFENSIVE = {
  atk: 0,
  magic: 0,
  magic_str: 0,
  ranged: 0,
  ranged_str: 0,
  str: 0
};

/**
 * Default skills
 */
const DEFAULT_SKILLS = {
  atk: 1,
  def: 1,
  hp: 10,
  magic: 1,
  ranged: 1,
  str: 1
};

/**
 * Default immunities
 */
const DEFAULT_IMMUNITIES = {
  burn: null
};

/**
 * Default monster inputs
 */
const DEFAULT_MONSTER_INPUTS = {
  isFromCoxCm: false,
  toaInvocationLevel: 0,
  toaPathLevel: 0,
  partyMaxCombatLevel: 126,
  partyAvgMiningLevel: 99,
  partyMaxHpLevel: 99,
  partySize: 1,
  monsterCurrentHp: 150,
  defenceReductions: {
    vulnerability: false,
    accursed: false,
    elderMaul: 0,
    dwh: 0,
    arclight: 0,
    bgs: 0,
  },
  phase: undefined
};

/**
 * Validate and initialize monster for DPS endpoint
 */
export function validateAndInitializeMonster(monster: any): Monster {
  console.log('Validating monster:', monster.name);
  
  // Create a copy to avoid mutating the original
  const validatedMonster = { ...monster };

  // Validate required properties
  if (!validatedMonster?.id || !validatedMonster?.name) {
    throw new Error('Invalid monster data: missing required properties (id, name)');
  }

  // Initialize inputs if missing
  if (!validatedMonster.inputs) {
    console.log('Initializing missing monster inputs');
    validatedMonster.inputs = { ...DEFAULT_MONSTER_INPUTS };
  } else {
    // Ensure all required inputs are present
    validatedMonster.inputs = {
      ...DEFAULT_MONSTER_INPUTS,
      ...validatedMonster.inputs
    };
  }

  // Initialize defensive bonuses if missing
  if (!validatedMonster.defensive) {
    console.log('Initializing missing defensive bonuses');
    validatedMonster.defensive = { ...DEFAULT_DEFENSIVE };
  } else {
    // Ensure all defensive properties are present
    validatedMonster.defensive = {
      ...DEFAULT_DEFENSIVE,
      ...validatedMonster.defensive
    };
  }

  // Initialize offensive bonuses if missing
  if (!validatedMonster.offensive) {
    console.log('Initializing missing offensive bonuses');
    validatedMonster.offensive = { ...DEFAULT_OFFENSIVE };
  } else {
    // Ensure all offensive properties are present
    validatedMonster.offensive = {
      ...DEFAULT_OFFENSIVE,
      ...validatedMonster.offensive
    };
  }

  // Initialize skills if missing
  if (!validatedMonster.skills) {
    console.log('Initializing missing skills');
    validatedMonster.skills = { ...DEFAULT_SKILLS };
  } else {
    // Ensure all skill properties are present
    validatedMonster.skills = {
      ...DEFAULT_SKILLS,
      ...validatedMonster.skills
    };
  }

  // Initialize immunities if missing
  if (!validatedMonster.immunities) {
    validatedMonster.immunities = { ...DEFAULT_IMMUNITIES };
  }

  // Initialize attributes if missing
  if (!validatedMonster.attributes) {
    validatedMonster.attributes = [];
  }

  // Initialize weakness as null if missing
  if (validatedMonster.weakness === undefined) {
    validatedMonster.weakness = null;
  }

  // Convert style object to string if needed (for compatibility)
  if (typeof validatedMonster.style === 'object' && validatedMonster.style?.type) {
    console.log('Converting style object to string:', validatedMonster.style.type);
    validatedMonster.style = validatedMonster.style.type;
  }

  // Ensure style is a string
  if (!validatedMonster.style || typeof validatedMonster.style !== 'string') {
    console.log('Setting default style to melee');
    validatedMonster.style = 'melee';
  }

  console.log('Monster validation complete for:', validatedMonster.name);
  return validatedMonster as Monster;
}

/**
 * Validate and initialize player equipment to ensure null slots don't contain empty objects
 */
export function validateAndInitializePlayer(player: any): any {
  console.log('Validating player equipment...');
  
  const validatedPlayer = { ...player };
  
  if (validatedPlayer.equipment) {
    const equipment = validatedPlayer.equipment;
    
    // Convert empty objects to null for equipment slots
    Object.keys(equipment).forEach(slot => {
      if (equipment[slot] && typeof equipment[slot] === 'object') {
        // If it's an empty object or has no meaningful properties, set to null
        const hasProperties = Object.keys(equipment[slot]).some(key => 
          equipment[slot][key] !== null && 
          equipment[slot][key] !== undefined && 
          equipment[slot][key] !== ''
        );
        
        if (!hasProperties) {
          console.log(`Converting empty equipment slot ${slot} to null`);
          equipment[slot] = null;
        }
      }
    });
    
    // Ensure all required equipment slots exist
    const requiredSlots = ['weapon', 'ammo', 'head', 'cape', 'neck', 'body', 'legs', 'hands', 'feet', 'ring'];
    requiredSlots.forEach(slot => {
      if (!(slot in equipment)) {
        console.log(`Adding missing equipment slot: ${slot}`);
        equipment[slot] = null;
      }
    });
  } else {
    // Initialize equipment object if completely missing
    console.log('Initializing missing equipment object');
    validatedPlayer.equipment = {
      weapon: null,
      ammo: null,
      head: null,
      cape: null,
      neck: null,
      body: null,
      legs: null,
      hands: null,
      feet: null,
      ring: null
    };
  }
  
  // Initialize player style if missing
  if (!validatedPlayer.style) {
    console.log('Initializing missing player style');
    validatedPlayer.style = {
      type: 'slash',
      stance: 'Accurate'
    };
  }
  
  // Initialize player skills if missing
  if (!validatedPlayer.skills) {
    console.log('Initializing missing player skills');
    validatedPlayer.skills = {
      atk: 99,
      str: 99,
      def: 99,
      ranged: 99,
      magic: 99,
      prayer: 99,
      hp: 99,
      mining: 99,
      herblore: 99
    };
  }
  
  // Initialize player boosts if missing
  if (!validatedPlayer.boosts) {
    console.log('Initializing missing player boosts');
    validatedPlayer.boosts = {
      atk: 0,
      str: 0,
      def: 0,
      ranged: 0,
      magic: 0,
      prayer: 0,
      hp: 0,
      mining: 0,
      herblore: 0
    };
  }
  
  // Initialize player spells if missing
  if (validatedPlayer.spell === undefined) {
    validatedPlayer.spell = null;
  }
  
  // Initialize player prayers if missing
  if (!validatedPlayer.prayers) {
    console.log('Initializing missing player prayers');
    validatedPlayer.prayers = [];
  }
  
  // Initialize attack speed if missing
  if (!validatedPlayer.attackSpeed) {
    validatedPlayer.attackSpeed = 4; // Default attack speed
  }
  
  // Initialize player buffs if missing
  if (!validatedPlayer.buffs) {
    console.log('Initializing missing player buffs');
    validatedPlayer.buffs = {
      potions: [],
      onSlayerTask: true,
      inWilderness: false,
      kandarinDiary: true,
      chargeSpell: false,
      markOfDarknessSpell: false,
      forinthrySurge: false,
      soulreaperStacks: 0,
      baAttackerLevel: 0,
      chinchompaDistance: 4,
      usingSunfireRunes: false
    };
  }
  
  // Initialize bonuses if missing (gear bonuses, not combat bonuses)
  if (!validatedPlayer.bonuses) {
    console.log('Initializing missing player bonuses');
    validatedPlayer.bonuses = {
      str: 0,
      ranged_str: 0,
      magic_str: 0,
      prayer: 0
    };
  }
  
  // Initialize defensive stats if missing
  if (!validatedPlayer.defensive) {
    console.log('Initializing missing player defensive stats');
    validatedPlayer.defensive = {
      stab: 0,
      slash: 0,
      crush: 0,
      magic: 0,
      ranged: 0
    };
  }
  
  // Initialize offensive stats if missing
  if (!validatedPlayer.offensive) {
    console.log('Initializing missing player offensive stats');
    validatedPlayer.offensive = {
      stab: 0,
      slash: 0,
      crush: 0,
      magic: 0,
      ranged: 0
    };
  }
  
  console.log('Player validation complete');
  return validatedPlayer;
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
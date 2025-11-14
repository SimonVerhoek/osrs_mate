import { availableEquipment } from '@/lib/Equipment';
import { EquipmentPiece } from '@/types/Equipment';
import { EquipmentCategory } from '@/enums/EquipmentCategory';
import { PaginatedResponse, paginateResults } from './monsterUtils';

// Equipment search parameters interface
export interface EquipmentSearchParams {
  name?: string;
  category?: string;
  slot?: string;
  page?: number;
  limit?: number;
}

/**
 * Get all available equipment
 */
export function getCompleteEquipment(): EquipmentPiece[] {
  return availableEquipment; // Already fully loaded and typed
}

/**
 * Get a single equipment piece by ID
 */
export function getEquipmentById(id: number): EquipmentPiece | undefined {
  return availableEquipment.find(item => item.id === id);
}

/**
 * Filter equipment based on search parameters
 */
export function filterEquipment(equipment: EquipmentPiece[], params: EquipmentSearchParams): EquipmentPiece[] {
  return equipment.filter(item => {
    // Name search (partial, case-insensitive)
    if (params.name && !item.name.toLowerCase().includes(params.name.toLowerCase())) {
      return false;
    }
    
    // Category filter
    if (params.category && item.category !== params.category) {
      return false;
    }
    
    // Slot filter
    if (params.slot && item.slot !== params.slot) {
      return false;
    }
    
    return true;
  });
}

/**
 * Search equipment with pagination
 */
export function searchEquipment(params: EquipmentSearchParams): PaginatedResponse<EquipmentPiece> {
  const allEquipment = getCompleteEquipment();
  const filteredEquipment = filterEquipment(allEquipment, params);
  
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  
  return paginateResults(filteredEquipment, page, limit);
}

/**
 * Get all available equipment categories
 */
export function getEquipmentCategories(): string[] {
  const categories = new Set<string>();
  availableEquipment.forEach(item => {
    if (item.category) {
      categories.add(item.category);
    }
  });
  return Array.from(categories).sort();
}

/**
 * Get all available equipment slots
 */
export function getEquipmentSlots(): string[] {
  const slots = new Set<string>();
  availableEquipment.forEach(item => {
    if (item.slot) {
      slots.add(item.slot);
    }
  });
  return Array.from(slots).sort();
}
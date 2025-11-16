/**
 * Safe wrapper around PlayerVsNPCCalc that handles the constants import issue
 * by injecting missing constants and falling back to basic calculations if needed
 */

import PlayerVsNPCCalc from '@/lib/PlayerVsNPCCalc';
import type { Player } from '@/types/Player';
import type { Monster } from '@/types/Monster';
import { injectConstants, areConstantsAvailable } from './constantsBridge';

export class SafePlayerVsNPCCalc extends PlayerVsNPCCalc {
  // Cache for expensive calculations within a single API call
  private _cachedHitChance?: number;
  private _cachedMaxHit?: number;
  private _cachedDps?: number;
  private _cachedTtk?: number;

  constructor(player: Player, monster: Monster, opts?: any) {
    super(player, monster, opts);
    
    // Try to inject constants for the submodule to use
    injectConstants();
  }
  
  getHitChance(): number {
    if (this._cachedHitChance !== undefined) {
      return this._cachedHitChance;
    }

    // Try to use the submodule's optimized calculation first
    if (areConstantsAvailable()) {
      try {
        const result = super.getHitChance();
        this._cachedHitChance = result;
        return result;
      } catch (error) {
        console.warn('Submodule getHitChance() failed, using fallback calculation:', error instanceof Error ? error.message : error);
      }
    } else {
      console.warn('Constants not available, using fallback hit chance calculation');
    }

    // Fallback: Basic hit chance calculation
    this._cachedHitChance = this.calculateBasicHitChance();
    return this._cachedHitChance;
  }
  
  private getCombatBonus(): number {
    // Get offensive bonuses from equipment
    const weapon = this.player.equipment?.weapon;
    if (!weapon || !weapon.offensive) return 0;
    
    const styleType = this.player.style?.type || 'melee';
    switch (styleType) {
      case 'ranged':
        return weapon.offensive.ranged || 0;
      case 'magic':
        return weapon.offensive.magic || 0;
      case 'stab':
        return weapon.offensive.stab || 0;
      case 'slash':
        return weapon.offensive.slash || 0;
      case 'crush':
        return weapon.offensive.crush || 0;
      default: // fallback to best melee bonus
        return Math.max(
          weapon.offensive.stab || 0,
          weapon.offensive.slash || 0,
          weapon.offensive.crush || 0
        );
    }
  }
  
  private getMonsterDefenceBonus(): number {
    if (!this.monster.defensive) return 0;
    
    const styleType = this.player.style?.type || 'melee';
    switch (styleType) {
      case 'ranged':
        return this.monster.defensive.ranged || 0;
      case 'magic':
        return this.monster.defensive.magic || 0;
      case 'stab':
        return this.monster.defensive.stab || 0;
      case 'slash':
        return this.monster.defensive.slash || 0;
      case 'crush':
        return this.monster.defensive.crush || 0;
      default: // fallback for generic defense
        return Math.max(
          this.monster.defensive.stab || 0,
          this.monster.defensive.slash || 0,
          this.monster.defensive.crush || 0
        );
    }
  }
  
  private getPrayerMultiplier(): number {
    // Simplified prayer calculation
    if (!this.player.prayers || this.player.prayers.length === 0) return 1.0;
    
    // Basic prayer bonuses (simplified)
    let multiplier = 1.0;
    for (const prayer of this.player.prayers) {
      if (prayer.includes('Ultimate Strength') || prayer.includes('Piety')) {
        multiplier *= 1.15; // 15% bonus
      } else if (prayer.includes('Super Strength') || prayer.includes('Chivalry')) {
        multiplier *= 1.10; // 10% bonus
      } else if (prayer.includes('Strength')) {
        multiplier *= 1.05; // 5% bonus
      }
    }
    return multiplier;
  }
  
  private getStyleMultiplier(): number {
    const stance = this.player.style?.stance || 'Accurate';
    switch (stance.toLowerCase()) {
      case 'aggressive':
        return 1.03; // +3 invisible attack levels
      case 'controlled':
        return 1.01; // +1 invisible attack level
      case 'accurate':
      case 'defensive':
      default:
        return 1.0;
    }
  }
  
  getDps(): number {
    if (this._cachedDps !== undefined) {
      return this._cachedDps;
    }

    // Try to use the submodule's optimized calculation first
    if (areConstantsAvailable()) {
      try {
        const result = super.getDps();
        this._cachedDps = result;
        return result;
      } catch (error) {
        console.warn('Submodule getDps() failed, using fallback calculation:', error instanceof Error ? error.message : error);
      }
    } else {
      console.warn('Constants not available, using fallback DPS calculation');
    }

    // Fallback: Basic DPS calculation
    this._cachedDps = this.calculateBasicDps();
    return this._cachedDps;
  }
  
  getAttackSpeed(): number {
    // Get weapon attack speed, default to 4 ticks
    const weapon = this.player.equipment?.weapon;
    if (weapon && typeof weapon.speed === 'number') {
      return weapon.speed;
    }
    return 4; // Default attack speed
  }
  
  getMax(): number {
    if (this._cachedMaxHit !== undefined) {
      return this._cachedMaxHit;
    }

    // Try to use the submodule's optimized calculation first
    if (areConstantsAvailable()) {
      try {
        const result = super.getMax();
        this._cachedMaxHit = result;
        return result;
      } catch (error) {
        console.warn('Submodule getMax() failed, using fallback calculation:', error instanceof Error ? error.message : error);
      }
    } else {
      console.warn('Constants not available, using fallback max hit calculation');
    }

    // Fallback: Basic max hit calculation
    this._cachedMaxHit = this.calculateBasicMaxHit();
    return this._cachedMaxHit;
  }
  
  getTtk(): number {
    if (this._cachedTtk !== undefined) {
      return this._cachedTtk;
    }

    // Try to use the submodule's optimized calculation first
    if (areConstantsAvailable()) {
      try {
        const result = super.getTtk();
        this._cachedTtk = result;
        return result;
      } catch (error) {
        console.warn('Submodule getTtk() failed, using fallback calculation:', error instanceof Error ? error.message : error);
      }
    } else {
      console.warn('Constants not available, using fallback TTK calculation');
    }

    // Fallback: Basic TTK calculation
    this._cachedTtk = this.calculateBasicTtk();
    return this._cachedTtk;
  }

  // Fallback calculation methods (only used if submodule fails)
  private calculateBasicHitChance(): number {
    const attackLevel = this.player.skills.atk + (this.player.boosts?.atk || 0);
    const attackBonus = this.getCombatBonus();
    
    const effectiveAttackLevel = Math.floor(attackLevel * this.getPrayerMultiplier() * this.getStyleMultiplier());
    const maxAttackRoll = (effectiveAttackLevel + 8) * (attackBonus + 64);
    
    const defenceLevel = this.monster.skills.def || 1;
    const defenceBonus = this.getMonsterDefenceBonus();
    const maxDefenceRoll = (defenceLevel + 9) * (defenceBonus + 64);
    
    let hitChance;
    if (maxAttackRoll > maxDefenceRoll) {
      hitChance = 1 - (maxDefenceRoll + 2) / (2 * (maxAttackRoll + 1));
    } else {
      hitChance = maxAttackRoll / (2 * (maxDefenceRoll + 1));
    }
    
    return Math.max(0, Math.min(1, hitChance));
  }

  private calculateBasicMaxHit(): number {
    const strengthLevel = this.player.skills.str + (this.player.boosts?.str || 0);
    const strengthBonus = this.player.equipment?.weapon?.bonuses?.str || 0;
    
    const effectiveStrengthLevel = Math.floor(strengthLevel * this.getPrayerMultiplier() * this.getStyleMultiplier());
    const baseDamage = Math.floor(0.5 + effectiveStrengthLevel * (strengthBonus + 64) / 640);
    
    return Math.max(baseDamage, strengthBonus > 0 ? 1 : 0);
  }

  private calculateBasicDps(): number {
    const maxHit = this.calculateBasicMaxHit();
    const hitChance = this.calculateBasicHitChance();
    const attackSpeed = this.getAttackSpeed();
    
    const averageDamage = (maxHit / 2) * hitChance;
    const dps = averageDamage / (attackSpeed * 0.6);
    
    return Math.max(0, dps);
  }

  private calculateBasicTtk(): number {
    const monsterHp = this.monster.inputs?.monsterCurrentHp || this.monster.skills.hp || 1;
    const dps = this.calculateBasicDps();
    
    if (dps <= 0) {
      return 999;
    }
    
    return Math.max(0, monsterHp / dps);
  }
}

export default SafePlayerVsNPCCalc;

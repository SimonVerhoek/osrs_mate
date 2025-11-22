# Claude Development Rules

## CRITICAL RULE: No Submodule Edits

**DO NOT edit any files in the `externals/` directory.**

The `externals/osrs-dps-calc/` directory is a submodule from a separate project and must not be modified.

### Why This Rule Exists:
- The `externals/osrs-dps-calc/` is a Git submodule pointing to an external repository
- Changes to submodule files would be lost when the submodule is updated
- Modifications could break compatibility with the upstream project
- The submodule is maintained separately with its own development cycle

### Instead of Editing Submodule Files:
1. **Create wrapper utilities** in the main project (`utils/` directory)
2. **Import and re-export** functions from the submodule with modifications
3. **Add validation layers** in API endpoints to handle missing properties
4. **Transform data** at the API boundary rather than modifying source types
5. **Use composition** over modification when extending functionality

### Example Approaches:
```typescript
// ✅ GOOD: Create wrapper utility
import { getMonsters, INITIAL_MONSTER_INPUTS } from '../externals/osrs-dps-calc/src/lib/Monsters';

export function getCompleteMonsters() {
  return getMonsters().map(monster => ({
    ...monster,
    inputs: { ...INITIAL_MONSTER_INPUTS }
  }));
}

// ❌ BAD: Editing submodule files
// Don't modify externals/osrs-dps-calc/src/lib/Monsters.ts
```

### Remember:
- Work around submodule limitations, don't modify the submodule
- Use the existing utilities and types from the submodule
- Add missing functionality through wrapper functions and validation layers

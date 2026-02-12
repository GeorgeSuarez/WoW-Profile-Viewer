# WoW Profile Viewer - Test Suite

Comprehensive test suite using Bun's built-in test runner (`bun:test`).

## Test Files

| File | Description | Tests |
|------|-------------|-------|
| `utils.test.ts` | Utility function tests | 11 |
| `blizzard-api.test.ts` | Realm slug conversion tests | 6 |
| `types.test.ts` | Type validation & data structure tests | 12 |

**Total: 29 tests**

## Running Tests

```bash
# Run all tests
bun test

# Run specific test file
bun test utils.test.ts
bun test blizzard-api.test.ts
bun test types.test.ts

# Run with coverage
bun test --coverage

# Run in watch mode
bun test --watch
```

## Test Coverage

### ✅ `utils.test.ts`
Tests for the `getItemQuality` function that determines item rarity:
- Legendary item detection (Thunderfury, Ashbringer, etc.)
- Epic indicator detection (Reins, Drake, Phoenix, Raven, Swift)
- Quality cycling based on index (common → uncommon → rare → epic → legendary)
- Case-insensitive matching

### ✅ `blizzard-api.test.ts`
Tests for the `realmToSlug` function:
- Lowercase conversion
- Space to hyphen replacement
- Apostrophe handling (Mal'Ganis → mal-ganis)
- Multiple hyphen collapsing
- Leading/trailing hyphen removal
- Complex realm names

### ✅ `types.test.ts`
TypeScript type validation and structure tests:
- WoWCharacter interface validation
- WoWAchievement interface validation  
- WoWMount interface validation
- WoWToy interface validation
- CharacterProfile complete structure
- Stats calculation logic (achievements, mounts, toys)

## Test Structure

Tests use Bun's native test API:

```typescript
import { test, expect, describe } from "bun:test";

describe("Feature Name", () => {
  test("should do something", () => {
    expect(actual).toBe(expected);
  });
});
```

## Assertions

Available matchers:
- `expect(value).toBe(expected)` - Strict equality
- `expect(value).toEqual(expected)` - Deep equality
- `expect(array).toHaveLength(n)` - Array length
- `expect(value).toBeUndefined()` - Undefined check
- `expect(value).not.toBe(expected)` - Negation

## What's Tested

- **Business Logic**: Item quality classification, realm name normalization
- **Data Structures**: TypeScript interfaces and object shapes
- **Edge Cases**: Empty values, special characters, boundary conditions

## What's Not Tested (Future Work)

- Frontend React components (requires jsdom setup)
- Server HTTP routes (requires port management)
- Blizzard API integration (requires mocking fetch)
- End-to-end workflows

## Adding Tests

Create a file ending in `.test.ts`:

```typescript
import { test, expect, describe } from "bun:test";

describe("New Feature", () => {
  test("handles expected case", () => {
    const result = myFunction("input");
    expect(result).toBe("expected output");
  });

  test("handles edge case", () => {
    const result = myFunction("");
    expect(result).toBe("default");
  });
});
```

Run with `bun test filename.test.ts`

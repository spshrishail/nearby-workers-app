---
name: DB Schema Extension Pattern
description: When new nullable columns are added to a table with existing demo/seed rows, a backfill is needed.
---

When adding new columns to an existing table that already has seeded rows, the new columns are NULL on all existing rows. The pattern used in this project:

1. Add columns to Drizzle schema (nullable, no default or default null)
2. Run `pnpm --filter @workspace/db run push`
3. In `seed.ts`, add a `backfillDemoWorkerFields()` function that uses `UPDATE WHERE phone = ?` to set values on existing demo rows
4. In `seedIfEmpty()`, if workers already exist, call `backfillDemoWorkerFields()` before returning early

**Why:** The seed check `if (workerCount > 0) return` skips inserting new data, so existing rows never get the new columns populated unless explicitly updated.

**How to apply:** Any time a new field is added to users, posts, or other tables with demo data, add or update the backfill in the matching seed function.

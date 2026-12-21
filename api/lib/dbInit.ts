import { initDatabase } from '../../server/services/databaseService.js';

let initPromise: Promise<void> | null = null;

/**
 * Ensures the database schema is initialized once per warm serverless container,
 * awaiting completion and resetting on failure so subsequent requests can retry.
 */
export async function ensureDatabaseInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = initDatabase().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
}

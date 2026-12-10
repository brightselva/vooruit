/** Bindings and variables from wrangler.toml and Pages secrets (architecture §8). */
export interface Env {
  DB: D1Database;
  DATA: R2Bucket;
  GOOGLE_CLIENT_ID: string;
  R2_ACCOUNT_ID: string;
  R2_BUCKET: string;
}

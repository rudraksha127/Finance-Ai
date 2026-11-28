import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().max(65535).default(4000),
  PERSISTENCE_MODE: z.enum(['local', 'postgres']).default('local'),
  DATABASE_URL: z.string().optional(),
  JWT_ACCESS_SECRET: z
    .string()
    .min(16, 'JWT_ACCESS_SECRET must be at least 16 characters')
    .default('change-me-local-dev-access-secret-min-32-chars'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16, 'JWT_REFRESH_SECRET must be at least 16 characters')
    .default('change-me-local-dev-refresh-secret-min-32-chars'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://127.0.0.1:3000'),
  ML_ENGINE_URL: z.string().url().default('http://127.0.0.1:8000'),
  ML_ENGINE_TIMEOUT_MS: z.coerce.number().int().min(200).max(30000).default(2500),
  RATE_LIMIT_TTL_MS: z.coerce.number().int().positive().default(60000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(180),
});

export type AppEnvConfig = z.infer<typeof envSchema>;

let cachedConfig: AppEnvConfig | null = null;

/**
 * Validates runtime environment configuration once on startup so invalid
 * configuration fails fast with actionable error diagnostics.
 */
export function loadAndValidateEnv(): AppEnvConfig {
  if (cachedConfig) return cachedConfig;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid Trader King API configuration: ${issues}`);
  }
  if (
    parsed.data.NODE_ENV === 'production' &&
    parsed.data.JWT_ACCESS_SECRET.includes('change-me')
  ) {
    throw new Error(
      'Production startup refused: default JWT_ACCESS_SECRET must be rotated.',
    );
  }
  cachedConfig = parsed.data;
  return cachedConfig;
}

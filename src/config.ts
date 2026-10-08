import 'dotenv/config';

export type Challenge = 'easy' | 'harder' | 'hard';

const requiredFlag = (name: string, fallback: string): string => process.env[name] ?? fallback;

export const config = {
  port: Number(process.env.PORT ?? 3000),
  databasePath: process.env.DATABASE_PATH ?? './data/blog.sqlite',
  // baseUrl: process.env.BASE_URL ?? `http://127.0.0.1:${process.env.PORT ?? 3000}`,
  baseUrl: `http://127.0.0.1:${process.env.PORT ?? 3000}`,
  turnstileMode: process.env.TURNSTILE_MODE ?? 'development',
  turnstileSiteKey: process.env.TURNSTILE_SITE_KEY ?? '1x00000000000000000000AA',
  turnstileSecret: process.env.TURNSTILE_SECRET ?? '',
  developmentTurnstileToken: process.env.DEV_TURNSTILE_TOKEN ?? 'ctf-development-token',
  botTimeoutMs: Number(process.env.BOT_TIMEOUT_MS ?? 10000),
  flags: {
    easy: requiredFlag('FLAG_EASY', 'flag{stored_xss_is_a_classic}'),
    harder: requiredFlag('FLAG_HARDER', 'flag{blacklists_are_not_sanitizers}'),
    hard: requiredFlag('FLAG_HARD', 'flag{dom_names_are_global}'),
  } satisfies Record<Challenge, string>,
};

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

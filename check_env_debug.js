
require('dotenv').config({ path: '.env.local' });
const { z } = require('zod');

const optionalUrl = z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().url('Invalid URL format').optional()
);

const schema = z.object({
  NEXT_PUBLIC_SENTRY_DSN: optionalUrl,
  UPSTASH_REDIS_REST_URL: optionalUrl,
});

console.log('NEXT_PUBLIC_SENTRY_DSN:', JSON.stringify(process.env.NEXT_PUBLIC_SENTRY_DSN));
console.log('UPSTASH_REDIS_REST_URL:', JSON.stringify(process.env.UPSTASH_REDIS_REST_URL));

try {
  schema.parse(process.env);
  console.log('Validation passed');
} catch (e) {
  console.log('Validation failed');
  console.log(e.issues);
}

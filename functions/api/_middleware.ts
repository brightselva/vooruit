import type { Env } from '../_lib/env';
import { apiError } from '../_lib/http';

/** Turns uncaught errors into the standard error shape. Logs never include request bodies or PII. */
export const onRequest: PagesFunction<Env> = async ({ next, request }) => {
  try {
    return await next();
  } catch (error) {
    console.error('api_error', { path: new URL(request.url).pathname, name: (error as Error).name });
    return apiError('INTERNAL', 'Something went wrong.');
  }
};

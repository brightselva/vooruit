import type { Env } from '../_lib/env';
import { apiError } from '../_lib/http';

/** Unknown /api routes get a JSON 404 instead of falling through to the SPA's index.html. */
export const onRequest: PagesFunction<Env> = () => apiError('NOT_FOUND', 'Unknown API route.');

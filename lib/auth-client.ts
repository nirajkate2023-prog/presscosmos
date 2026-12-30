import { createAuthClient } from 'better-auth/react';
import { inferAdditionalFields } from 'better-auth/client/plugins';
export const authClient = createAuthClient({ plugins: [inferAdditionalFields({ user: { company: { type: 'string', required: false }, website: { type: 'string', required: false }, country: { type: 'string', required: false } } })] });

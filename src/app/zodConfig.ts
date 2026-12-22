import { z } from 'zod';

/**
 * Zod setup, imported first by main.tsx. Zod probes `Function('')` to know whether it may generate code; the throw is swallowed,
 * but a strict CSP (no `unsafe-eval`) reports each probe as a violation. `jitless` skips the probe: the schemas then run in
 * their interpreted mode, which is plenty for the forms of the portal.
 */
z.config({ jitless: true });

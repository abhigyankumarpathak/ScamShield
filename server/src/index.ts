import { serve } from '@hono/node-server';

import { configFromEnv, createApp } from './app.js';

const config = configFromEnv();
const port = Number(process.env.PORT ?? 3000);

serve({ fetch: createApp(config).fetch, port }, (info) => {
  console.log(`server listening on port ${info.port}`);
  console.log(`analysis: ${config.apiKey && config.model ? 'configured' : 'off (returns 501)'}`);
});

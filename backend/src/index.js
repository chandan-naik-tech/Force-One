import app, { ensureReady } from './app.js';

await ensureReady();

app.listen(process.env.PORT || 4000, () =>
  console.log('Force One server running on :' + (process.env.PORT || 4000))
);

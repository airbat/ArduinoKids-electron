import { createApp } from './app.js';

const PORT = process.env.PORT || 8787;
const app = createApp();

app.listen(PORT, '127.0.0.1', () => {
  console.log(`[arduinokids-server] http://127.0.0.1:${PORT}`);
});

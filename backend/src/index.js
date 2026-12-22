import "dotenv/config";
import { createApp } from "./app.js";

const app = createApp();
const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Renuka Enterprises backend listening on http://localhost:${port}`);
});

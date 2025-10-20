import { createServer } from "http";
import app from "./app.js";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 4000;
const server = createServer(app);

server.listen(PORT, () => {
  console.log(`backendstock running on http://localhost:${PORT}`);
});

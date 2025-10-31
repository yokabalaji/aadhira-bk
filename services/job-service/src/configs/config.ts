import dotenv from "dotenv";

import path from "path";

dotenv.config();

// Determine the appropriate .env file
const envFile = `.env.${process.env.NODE_ENV || "development"}`;

// Load the environment variables from the selected .env file
dotenv.config({ path: path.resolve(process.cwd(), envFile) });

export default { ...process.env };

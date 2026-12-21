import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";
import * as schema from "./schema";

// Separate client on the websocket Pool driver — the only one of our two
// Neon drivers that supports real multi-statement transactions. Used
// exclusively for the booking-creation transaction (double-booking guard).
// Reuse `db` from ./index for every other query.
const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
export const txDb = drizzle(pool, { schema });

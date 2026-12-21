import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

// no-store: voorkom dat Next.js de Neon HTTP-queries in de data cache bewaart
const sql = neon(process.env.DATABASE_URL!, { fetchOptions: { cache: "no-store" } });
export const db = drizzle(sql, { schema });

import { pingDatabase, pool } from "../db/client.js";

try {
  await pingDatabase();
  console.log("MySQL connection OK");
} finally {
  await pool.end();
}

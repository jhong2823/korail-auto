import { pingDatabase } from "../db/client.js";

await pingDatabase();
console.log("MySQL connection OK");

/**
 * Quick connectivity check for local MySQL.
 * Usage: node scripts/check-db.mjs
 */
import "dotenv/config";
import mariadb from "mariadb";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is missing in .env");
  process.exit(1);
}

const parsed = new URL(url);
const config = {
  host: parsed.hostname,
  port: Number(parsed.port || 3306),
  user: decodeURIComponent(parsed.username),
  password: decodeURIComponent(parsed.password),
  database: parsed.pathname.replace(/^\//, "") || undefined,
  connectTimeout: 8000,
};

console.log("Connecting with:", {
  host: config.host,
  port: config.port,
  user: config.user,
  database: config.database,
  password: config.password ? "(set)" : "(empty)",
});

try {
  const conn = await mariadb.createConnection(config);
  const rows = await conn.query("SELECT DATABASE() AS db, USER() AS user, VERSION() AS version");
  console.log("OK:", rows[0]);
  await conn.end();
  process.exit(0);
} catch (err) {
  console.error("FAILED:", err.message);
  console.error("\nFix:");
  console.error("1) Open MySQL Workbench → connect as root");
  console.error("2) Run scripts/setup-local-mysql.sql");
  console.error("3) Or set DATABASE_URL=mysql://root:YOUR_PASSWORD@127.0.0.1:3306/devtools");
  process.exit(1);
}

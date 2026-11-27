#!/usr/bin/env node
/** Forgotten password: `npm run admin:reset-password -- "new password" [email]` */
import { randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const [password, emailArg] = process.argv.slice(2);
if (!password || password.length < 10) {
  console.error('Usage: npm run admin:reset-password -- "<nouveau mot de passe, 10+ caractères>" [email]');
  process.exit(1);
}
const dir = process.env.RUNTIME_DIR ?? path.join(process.cwd(), "data", "runtime");
const file = path.join(dir, "admin.json");
let current = {};
try {
  current = JSON.parse(fs.readFileSync(file, "utf8"));
} catch {
  // no account yet
}
const email = (emailArg ?? current.email ?? process.env.ADMIN_EMAIL ?? "").toLowerCase();
if (!email) {
  console.error("Aucun e-mail administrateur : passez-le en second argument.");
  process.exit(1);
}
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);
fs.mkdirSync(dir, { recursive: true });
const record = {
  email,
  passwordHash: `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`,
  version: (current.version ?? 0) + 1,
};
fs.writeFileSync(file, JSON.stringify(record, null, 2), { mode: 0o600 });
console.log(`Mot de passe réinitialisé pour ${email}. Toutes les sessions existantes sont révoquées.`);

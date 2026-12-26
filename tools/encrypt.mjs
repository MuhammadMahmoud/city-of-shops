// Encrypts a build of the game into game.enc, which index.html opens with the password.
// Usage: GAME_PASSWORD=... node tools/encrypt.mjs path/to/game.html
//
// game.enc layout: 16 bytes salt, 12 bytes IV, then the AES-256-GCM ciphertext with its tag.
import { webcrypto as crypto } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ITERATIONS = 1_000_000; // keep the same as in index.html
const output = fileURLToPath(new URL('../game.enc', import.meta.url));
const source = process.argv[2];
const password = process.env.GAME_PASSWORD;

if (!source || !password) {
  console.error('Usage: GAME_PASSWORD=... node tools/encrypt.mjs path/to/game.html');
  process.exit(1);
}

// Keeping the salt lets devices that remember the password open the new build.
const salt = existsSync(output)
  ? new Uint8Array(readFileSync(output).subarray(0, 16))
  : crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));

const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
  'deriveKey',
]);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
  material,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt'],
);
const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, readFileSync(source));

writeFileSync(output, Buffer.concat([salt, iv, new Uint8Array(encrypted)]));
console.log(`Wrote ${output}`);

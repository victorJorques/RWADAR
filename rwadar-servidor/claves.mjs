// =====================================================================
// RWAdar · claves nuevas del servidor propio (Supabase autoalojado)
// ---------------------------------------------------------------------
// Rellena en el .env del servidor todas las claves que vienen de ejemplo
// en .env.example: contraseña de la base, secreto JWT, claves del formato
// antiguo (ANON_KEY / SERVICE_ROLE_KEY) y del nuevo (sb_publishable_… y
// sb_secret_…, que son las que usan la web y la app de RWAdar), y las
// claves internas de Realtime, Supavisor, Studio, Logflare y Storage.
//
// Hace lo mismo que utils/generate-keys.sh y utils/add-new-auth-keys.sh
// de Supabase (self-hosted/v0.8.6), en un solo paso y sin enseñar nada.
// Solo cambia las que siguen con el valor de ejemplo o vacías: si se
// vuelve a ejecutar, no toca las que ya están puestas.
//
// Lo llama instalar.sh con un Node de usar y tirar:
//   docker run --rm -v /opt/rwadar/supabase:/w -w /w node:22-alpine \
//     node rwadar/claves.mjs .env
// Nunca imprime ninguna clave.
// =====================================================================
import crypto from 'node:crypto';
import fs from 'node:fs';

const archivo = process.argv[2] || '.env';
let env = fs.readFileSync(archivo, 'utf8');

const leer = (k) => {
  const m = env.match(new RegExp(`^${k}=(.*)$`, 'm'));
  return m ? m[1].trim() : undefined;
};
const poner = (k, v) => {
  const re = new RegExp(`^${k}=.*$`, 'm');
  env = re.test(env) ? env.replace(re, () => `${k}=${v}`) : `${env.replace(/\n?$/, '\n')}${k}=${v}\n`;
};

// Valores de ejemplo de .env.example: si una clave sigue así, se cambia.
const DE_EJEMPLO = [
  /^$/, /^your-/, /^this_password_is_insecure/, /^supabaserealtime$/,
  /^UpNVntn3cDxHJpq99YMc1T1AQgQpc8kfYTuRgBiYa15BLrx8etQoXz3gZv1/,
  /^625729a08b95bf1b7ff351a663f3a23c$/, /^850181e4652dd023b7a98c58ae0d2d34/,
  /^eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.eyAgCiAgICAicm9sZSI6/,
];
const deEjemplo = (k) => {
  const v = leer(k);
  return v === undefined || DE_EJEMPLO.some((re) => re.test(v));
};

const hex = (n) => crypto.randomBytes(n).toString('hex');
const b64 = (n) => crypto.randomBytes(n).toString('base64');
const b64u = (x) => Buffer.from(x).toString('base64url');

const cambiadas = [];
const generar = (k, fn) => {
  if (deEjemplo(k)) { poner(k, fn()); cambiadas.push(k); }
};

// 1 · Claves sueltas (como generate-keys.sh).
generar('POSTGRES_PASSWORD', () => hex(16));
generar('DASHBOARD_PASSWORD', () => hex(16));
generar('JWT_SECRET', () => b64(30));
generar('SECRET_KEY_BASE', () => b64(48));
generar('REALTIME_DB_ENC_KEY', () => hex(8));
generar('VAULT_ENC_KEY', () => hex(16));
generar('PG_META_CRYPTO_KEY', () => b64(24));
generar('LOGFLARE_PUBLIC_ACCESS_TOKEN', () => b64(24));
generar('LOGFLARE_PRIVATE_ACCESS_TOKEN', () => b64(24));
generar('S3_PROTOCOL_ACCESS_KEY_ID', () => hex(16));
generar('S3_PROTOCOL_ACCESS_KEY_SECRET', () => hex(32));
generar('MINIO_ROOT_PASSWORD', () => hex(16));

const jwtSecret = leer('JWT_SECRET');
const iat = Math.floor(Date.now() / 1000);
const exp = iat + 5 * 365 * 24 * 3600; // 5 años, como el original

// 2 · Claves del formato antiguo (JWT HS256 firmados con JWT_SECRET).
const hs256 = (rol) => {
  const h = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const p = b64u(JSON.stringify({ role: rol, iss: 'supabase', iat, exp }));
  return `${h}.${p}.${crypto.createHmac('sha256', jwtSecret).update(`${h}.${p}`).digest('base64url')}`;
};
if (cambiadas.includes('JWT_SECRET') || deEjemplo('ANON_KEY')) { poner('ANON_KEY', hs256('anon')); cambiadas.push('ANON_KEY'); }
if (cambiadas.includes('JWT_SECRET') || deEjemplo('SERVICE_ROLE_KEY')) { poner('SERVICE_ROLE_KEY', hs256('service_role')); cambiadas.push('SERVICE_ROLE_KEY'); }

// 3 · Claves del formato nuevo (como add-new-auth-keys.sh): par ES256,
//     JWKS y claves opacas sb_publishable_… / sb_secret_….
if (cambiadas.includes('JWT_SECRET') || deEjemplo('SUPABASE_PUBLISHABLE_KEY') || deEjemplo('JWT_KEYS')) {
  const { privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const jwk = privateKey.export({ format: 'jwk' });
  const kid = crypto.randomUUID();
  const oct = { kty: 'oct', k: Buffer.from(jwtSecret).toString('base64url'), alg: 'HS256' };
  const base = { kty: 'EC', kid, use: 'sig', alg: 'ES256', ext: true, crv: jwk.crv, x: jwk.x, y: jwk.y };
  const conPrivada = [{ ...base, key_ops: ['sign', 'verify'], d: jwk.d }, oct];
  const publica = { keys: [{ ...base, key_ops: ['verify'] }, oct] };
  const es256 = (rol) => {
    const h = b64u(JSON.stringify({ alg: 'ES256', typ: 'JWT', kid }));
    const p = b64u(JSON.stringify({ role: rol, iss: 'supabase', iat, exp }));
    const firma = crypto.sign('SHA256', Buffer.from(`${h}.${p}`), { key: privateKey, dsaEncoding: 'ieee-p1363' }).toString('base64url');
    return `${h}.${p}.${firma}`;
  };
  // Mismo formato que Supabase: prefijo + 22 caracteres + «_» + suma de control.
  const opaca = (prefijo) => {
    const intermedia = prefijo + crypto.randomBytes(17).toString('base64url').slice(0, 22);
    const suma = crypto.createHash('sha256').update(`supabase-self-hosted|${intermedia}`).digest('base64url').slice(0, 8);
    return `${intermedia}_${suma}`;
  };
  poner('SUPABASE_PUBLISHABLE_KEY', opaca('sb_publishable_'));
  poner('SUPABASE_SECRET_KEY', opaca('sb_secret_'));
  poner('ANON_KEY_ASYMMETRIC', es256('anon'));
  poner('SERVICE_ROLE_KEY_ASYMMETRIC', es256('service_role'));
  poner('JWT_KEYS', JSON.stringify(conPrivada));
  poner('JWT_JWKS', JSON.stringify(publica));
  cambiadas.push('SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SECRET_KEY', 'ANON_KEY_ASYMMETRIC', 'SERVICE_ROLE_KEY_ASYMMETRIC', 'JWT_KEYS', 'JWT_JWKS');
}

fs.writeFileSync(archivo, env, { mode: 0o600 });
fs.chmodSync(archivo, 0o600);
console.log(cambiadas.length
  ? `Claves nuevas: ${cambiadas.length} (no se enseñan; están en ${archivo}).`
  : 'Las claves ya estaban puestas: no se ha cambiado ninguna.');

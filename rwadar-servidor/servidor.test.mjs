// RWAdar · pruebas de los scripts del servidor propio (sin Docker ni red).
// El ensayo de punta a punta, con Docker, está en
// docs/VERIFICACION-SERVIDOR-PROPIO-2026-12-02.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.join(AQUI, '..');
const leer = (f) => fs.readFileSync(path.join(AQUI, f), 'utf8');
const SCRIPTS = ['comun.sh', 'instalar.sh', 'mudanza.sh', 'copia.sh', 'estado.sh', 'correo.sh', 'empezar-de-cero.sh', 'tunel-github.sh'];

test('los scripts de bash no tienen errores de sintaxis', () => {
  for (const s of SCRIPTS) execFileSync('bash', ['-n', path.join(AQUI, s)]);
});

test('la base, el repartidor y la puerta de la API solo escuchan dentro del servidor', () => {
  const y = leer('docker-compose.rwadar.yml');
  const puertos = [...y.matchAll(/^\s+- "([^"]+:\d+:\d+)"$/gm)].map((m) => m[1]);
  assert.deepEqual(puertos.sort(), ['127.0.0.1:5432:5432', '127.0.0.1:5433:5432', '127.0.0.1:6543:6543', '127.0.0.1:8000:8000']);
  assert.equal((y.match(/ports: !override/g) || []).length, 2, 'api-gw y supavisor sustituyen sus puertos');
});

test('Caddy solo publica cuentas (/auth/v1) y datos (/rest/v1); el resto, 404', () => {
  const c = leer('Caddyfile').replace(/^\s*#.*$/gm, '');
  assert.match(c, /@api path \/auth\/v1\/\* \/rest\/v1\/\*\n/);
  assert.match(c, /respond "RWAdar" 404/);
  assert.doesNotMatch(c, /studio|storage|realtime|functions|graphql/i);
  assert.match(c, /^http:\/\/:8081 \{/m, 'las plantillas de Auth, solo por HTTP interno');
});

test('las plantillas y asuntos de Auth son los de rwadar-app/plantillas-auth', () => {
  const y = leer('docker-compose.rwadar.yml');
  const leeme = fs.readFileSync(path.join(RAIZ, 'rwadar-app/plantillas-auth/LEEME.md'), 'utf8');
  for (const [archivo, asunto] of [['confirmar-alta.html', 'Confirma tu correo y desbloquea gratis la Academy'], ['recuperar-acceso.html', 'Recupera tu acceso a RWAdar']]) {
    assert.ok(fs.existsSync(path.join(RAIZ, 'rwadar-app/plantillas-auth', archivo)));
    assert.ok(y.includes(`http://caddy:8081/${archivo}`), archivo);
    assert.ok(y.includes(`"${asunto}"`) && leeme.includes(asunto), asunto);
  }
});

test('versión de Supabase fijada y la misma en todo el servidor', () => {
  assert.match(leer('comun.sh'), /^VERSION_SUPABASE="self-hosted\/v0\.8\.6"$/m);
  assert.doesNotMatch(leer('instalar.sh'), /self-hosted\/v\d/, 'instalar.sh usa VERSION_SUPABASE, sin repetirla');
});

test('claves.mjs: formato que acepta la web, sin valores de ejemplo y sin repetir', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-claves-'));
  const env = path.join(dir, '.env');
  fs.writeFileSync(env, [
    'POSTGRES_PASSWORD=your-super-secret-and-long-postgres-password',
    'JWT_SECRET=your-super-secret-jwt-token-with-at-least-32-characters-long',
    'ANON_KEY=',
    'SUPABASE_PUBLISHABLE_KEY=', 'SUPABASE_SECRET_KEY=', 'JWT_KEYS=', 'JWT_JWKS=',
    'DASHBOARD_PASSWORD=this_password_is_insecure_and_should_be_updated',
    'STUDIO_DEFAULT_ORGANIZATION=Default Organization', '',
  ].join('\n'));
  const salida = execFileSync('node', [path.join(AQUI, 'claves.mjs'), env], { encoding: 'utf8' });
  const v = Object.fromEntries(fs.readFileSync(env, 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
  // La misma expresión que rwadar-acceso/servidor.mjs exige a la clave publicable.
  assert.match(v.SUPABASE_PUBLISHABLE_KEY, /^sb_publishable_[A-Za-z0-9_-]+$/);
  assert.match(v.SUPABASE_SECRET_KEY, /^sb_secret_[A-Za-z0-9_-]+$/);
  for (const k of ['ANON_KEY', 'SERVICE_ROLE_KEY', 'ANON_KEY_ASYMMETRIC', 'SERVICE_ROLE_KEY_ASYMMETRIC']) assert.equal(v[k].split('.').length, 3, k);
  assert.equal(JSON.parse(v.JWT_JWKS).keys.length, 2);
  assert.ok(!JSON.parse(v.JWT_JWKS).keys.some((k) => 'd' in k), 'la JWKS pública no lleva la parte privada');
  assert.ok(v.POSTGRES_PASSWORD.length >= 32 && !v.POSTGRES_PASSWORD.startsWith('your-'));
  assert.equal(v.STUDIO_DEFAULT_ORGANIZATION, 'Default Organization', 'no toca lo que no es una clave');
  for (const [k, valor] of Object.entries(v)) assert.ok(!salida.includes(valor) || valor.length < 12, `no imprime ${k}`);
  assert.equal((fs.statSync(env).mode & 0o777).toString(8), '600');
  const antes = fs.readFileSync(env, 'utf8');
  assert.match(execFileSync('node', [path.join(AQUI, 'claves.mjs'), env], { encoding: 'utf8' }), /no se ha cambiado ninguna/);
  assert.equal(fs.readFileSync(env, 'utf8'), antes, 'una segunda vez no cambia ninguna clave');
  fs.rmSync(dir, { recursive: true, force: true });
});

test('la mudanza pausa los trabajos programados y no deja los secretos fuera de la base', () => {
  const c = leer('comun.sh'), m = leer('mudanza.sh');
  assert.match(c, /active := false\) from cron\.job j join _cron c using \(jobname\)/, 'en el destino, todo en pausa');
  assert.match(c, /PAUSAR_ORIGEN/);
  assert.match(m, /IFS= read -r ok; \[ "\$ok" = PARAR \]/, 'pausar la nube pide escribir PARAR');
  assert.match(m, /shred -u "\$dir\/vault\.csv"/);
  assert.match(c, /session_replication_role=replica/, 'datos con los disparadores apagados (sin avisos repetidos)');
  assert.match(c, /docker exec -i -e PGPASSWORD "\$CONTENEDOR_BD" sh -c/, 'la contraseña de la nube va por el entorno, sin valor en la línea de órdenes');
  assert.match(m, /printf -v PGPASSWORD '%b'/, 'mudanza.sh separa la contraseña de la dirección');
  assert.match(m, /ORIGEN_URL="\$\{esquema\}\$\{usuario\}@\$\{resto\}"/, 'la dirección queda sin contraseña');
  assert.match(c, /printf 'apikey: %s\\n' "\$\(leer_env SUPABASE_SECRET_KEY\)" \| curl -fsS -o \/dev\/null -H @-/, 'la clave secreta no va en la línea de órdenes de curl');
});

test('la mudanza lleva los disparadores de las cuentas y comprueba antes de pausar', () => {
  const c = leer('comun.sh');
  assert.match(c, /pg_get_triggerdef\(t\.oid\)/);
  assert.ok((c.match(/disparadores-auth\.sql/g) || []).length >= 5, 'se saca, se exige, se copia, se aplica y se cuenta');
  const pausa = c.indexOf('count(cron.alter_job(jobid, active := false)) from cron.job where active');
  assert.ok(pausa > 0, 'hay una pausa de la nube');
  for (const previa of ['rolsuper or rolbypassrls', 'vault.decrypted_secrets', 'comprobar_destino "$dir"', 'avisos_en_vuelo)']) {
    assert.ok(c.indexOf(previa) > 0 && c.indexOf(previa) < pausa, `${previa} se comprueba antes de pausar la nube`);
  }
  assert.match(c, /CRON_NUBE="\$RWADAR_DIR\/cron-nube-original\.csv"/, 'el estado original de la nube vive fuera de la carpeta de la mudanza');
  const m = leer('mudanza.sh');
  assert.ok(m.indexOf('if [ "$(bd_valor "select to_regclass(\'cron.job\') is not null")" = t ]; then pausar; fi') < m.indexOf('pedir_url\n  mapfile'), 'reanudar-nube pausa antes este servidor');
});

test('Auth como en la nube: contraseña de 12, cambio de correo seguro y redirecciones exactas', () => {
  const y = leer('docker-compose.rwadar.yml');
  assert.match(y, /GOTRUE_PASSWORD_MIN_LENGTH: "12"/);
  assert.match(y, /GOTRUE_MAILER_SECURE_EMAIL_CHANGE_ENABLED: "true"/);
  assert.match(leer('instalar.sh'), /poner_env ADDITIONAL_REDIRECT_URLS "\$WEB\/,https:\/\/revision\.rwadar\.pages\.dev\/"/);
});

test('el túnel de GitHub solo reenvía a la base y nada más', () => {
  const t = leer('tunel-github.sh');
  assert.match(t, /'restrict,port-forwarding,permitopen="127\.0\.0\.1:%s",command="\/usr\/sbin\/nologin" %s\\n'/);
  assert.match(t, /useradd --system --create-home --shell \/usr\/sbin\/nologin/);
  assert.match(t, /sslmode=disable/);
  assert.match(t, /shred -u/);
});

test('el correo rechaza los puertos que Hetzner bloquea y protege la contraseña', () => {
  const c = leer('correo.sh');
  assert.match(c, /case "\$PUERTO" in 25\|465\) fallo/);
  assert.match(c, /poner_env SMTP_PASS "'\$CLAVE'"/);
});

test('la carpeta del servidor entra en Git (lista blanca)', () => {
  assert.match(fs.readFileSync(path.join(RAIZ, '.gitignore'), 'utf8'), /^!\/rwadar-servidor\/$/m);
});

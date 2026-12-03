// Pruebas del control «sin agente falso» (.claude/hooks/sin-agente-falso.mjs).
// Van aquí, dentro de «test:acceso» (rwadar-acceso/*.test.mjs), y no en el
// package.json de la raíz: ese archivo está en la lista del guardián de la OTA
// (rwadar-movil/scripts/comprobar-ota-compatible.cjs) y cualquier cambio en él
// pediría otro APK. Las pruebas son las mismas y siguen en «npm test» y en la CI.
import '../.claude/hooks/sin-agente-falso.test.mjs';

# Nuestro dominio `rwadar.app`, paso a paso

*Guía para Víctor · 3 de diciembre de 2026.* Para tener la web en
**`https://rwadar.app`** en vez de `rwadar.pages.dev`, como aconsejó
Fernando (Hausera) el 01/12: «para empezar a hacer marca, posicionar,
generar confianza».

**Qué cambia:** la dirección de la web. **Qué NO cambia:** la base de datos,
las cuentas, la app ni los datos (no hay mudanza). `rwadar.pages.dev` sigue
funcionando como siempre.

**Cuánto cuesta:** unos 8 $ el primer año y unos 14 $ los siguientes (el
precio exacto lo ves antes de pagar). Conectarlo a la web es gratis.

**Cuánto tarda:** unos 30 minutos tuyos, en 4 ratos.

| Paso | Quién | Tiempo |
|---|---|---|
| 1 · Comprar `rwadar.app` | Tú | 10 min |
| 2 · Preparar la web para la dirección nueva | Claude | mientras tanto |
| 3 · Conectar `rwadar.app` a la web | Tú (cuando Claude diga «listo») | 5 min |
| 4 · Publicar y comprobar | Claude | 15 min |
| 5 · Decirle a las cuentas la dirección nueva (Supabase) | Tú | 3 min |
| 6 · Dar de alta `rwadar.app` en Google | Tú | 5 min |
| 7 · Contárselo a Fernando | Tú (Claude te deja el correo escrito) | 2 min |

---

## Paso 1 · Comprar `rwadar.app` (10 minutos)

1. Entra en Cloudflare con la cuenta de siempre (la de la web):
   👉 <https://dash.cloudflare.com/login>
2. Comprueba que tu correo está **verificado** (si no, el dominio se bloquea
   a los 15 días):
   👉 <https://dash.cloudflare.com/profile>
   Al lado del correo tiene que poner *Verified*. Si no, pulsa *Resend
   verification* y abre el correo que te llega.
3. Abre la página para registrar dominios:
   👉 <https://dash.cloudflare.com/?to=/:account/domains/register>
   (si no se abre: menú de la izquierda › **Domain Registration** ›
   **Register Domains**).
4. En el buscador escribe `rwadar.app` y pulsa **Search**.
5. Al lado de `rwadar.app` pulsa **Purchase**.
6. **Años:** deja **1**. La renovación automática viene marcada: déjala.
7. **Datos de contacto:** tu nombre, dirección y teléfono **sin tildes ni
   eñes** (no las admite): por ejemplo, «Victor», «Alzira», «Valencia».
   Cloudflare los oculta al público.
8. **Pago:** tu tarjeta. **Mira el precio antes de pagar:** tiene que rondar
   los 8–15 $. Si sale mucho más, para y avisa a Claude.
9. Marca la casilla de aceptar los acuerdos y pulsa **Complete purchase**.
10. Si te llega un correo de Cloudflare para **verificar** o **confirmar los
    datos del dominio**, ábrelo y pulsa el botón.

✅ **Tienes que ver** `rwadar.app` en tus dominios:
👉 <https://dash.cloudflare.com/?to=/:account/domains>

➡️ **Dile a Claude: «comprado».** Todavía no lo conectes a nada.

❌ **Si sale «no disponible»:** no compres otro parecido; díselo a Claude.

---

## Paso 2 · Claude prepara la web (no tienes que hacer nada)

Claude cambia la web para que funcione bien en `rwadar.app`: lo que lee
Google (la dirección «oficial» de cada página y el mapa del sitio), los
enlaces de «Compartir», los enlaces de los correos de alta y de contraseña,
la analítica de visitas, la medición de Hausera y los avisos. Pasa las
pruebas y una revisión, y te dice **«listo para conectar»**.

---

## Paso 3 · Conectar `rwadar.app` a la web (5 minutos)

**Solo cuando Claude te diga «listo para conectar».**

1. Abre la lista de webs de Cloudflare:
   👉 <https://dash.cloudflare.com/?to=/:account/workers-and-pages>
   (si no se abre: menú de la izquierda › **Workers & Pages**; en algunos
   paneles está dentro de **Compute**).
2. Pulsa el proyecto **`rwadar`**.
3. Arriba, pestaña **Custom domains**.
4. Pulsa **Set up a custom domain**.
5. Escribe `rwadar.app` y pulsa **Continue**.
6. Pulsa **Activate domain**. Cloudflare crea solo todo lo necesario (no
   toques nada en DNS).
7. Repite del punto 4 al 6 con `www.rwadar.app` (para quien lo escriba con
   «www»).
8. Espera a que los dos pongan **Active** (de 1 a 15 minutos; refresca la
   página).

✅ **Tienes que ver** la web de RWAdar al abrir 👉 <https://rwadar.app>

➡️ **Dile a Claude: «conectado».**

❌ **Si pone *Verifying* o *Pending* más de 30 minutos:** haz una captura
y pásasela a Claude.

---

## Paso 4 · Claude publica y comprueba (no tienes que hacer nada)

Claude publica la web (revisión y producción) y comprueba en vivo, con
capturas, que en `rwadar.app` se ven las ofertas y las plataformas, que se
puede entrar con una cuenta y que `rwadar.pages.dev` sigue funcionando.
Después lanza el aviso de novedad a la gente.

---

## Paso 5 · Las cuentas, con la dirección nueva (3 minutos)

Para que los correos de «Confirma tu correo» y «Recupera tu acceso» lleven
a `rwadar.app`.

1. Abre la configuración de direcciones de las cuentas en Supabase:
   👉 <https://supabase.com/dashboard/project/exgpmjpaaebyoolpwced/auth/url-configuration>
2. **Site URL:** borra lo que haya y escribe `https://rwadar.app`
   › **Save**.
3. **Redirect URLs** › **Add URL** › escribe `https://rwadar.app/`
   › **Save URLs**. **No borres** las que ya hay (`https://rwadar.pages.dev/`
   y `https://revision.rwadar.pages.dev/`): siguen haciendo falta.

✅ **Tienes que ver** las tres direcciones en la lista.

➡️ **Prueba:** sal de tu cuenta en <https://rwadar.app>, pulsa «He olvidado
mi contraseña» con tu correo y abre el enlace del correo: tiene que llevarte
a `rwadar.app`.

---

## Paso 6 · Dar de alta `rwadar.app` en Google (5 minutos)

Para que Google empiece a enseñar la dirección nueva (es lo de «posicionar»
de Fernando).

1. Abre Google Search Console con tu cuenta de Google:
   👉 <https://search.google.com/search-console>
2. Arriba a la izquierda, en el desplegable de propiedades, **Añadir
   propiedad**.
3. Elige la caja de la izquierda, **Dominio**, escribe `rwadar.app` y
   pulsa **Continuar**.
4. Google detecta que el dominio está en Cloudflare: pulsa **Iniciar
   verificación** (o *Start verification*), entra en Cloudflare cuando te lo
   pida y pulsa **Authorize**. Si no te lo ofrece, pásale a Claude una
   captura de la pantalla.
5. Ya dentro de la propiedad `rwadar.app`: menú **Sitemaps** › escribe
   `https://rwadar.app/sitemap.xml` › **Enviar**.

✅ **Tienes que ver** el sitemap con estado **Correcto** (puede tardar un
día).

---

## Paso 7 · Contárselo a Fernando (2 minutos)

Claude te deja escrito un correo corto para responder a su sugerencia del
01/12, ya con el enlace nuevo. Tú solo lo lees y lo envías.

---

## Y después: la app en Google Play y en la App Store

**No necesitan el dominio**: se pueden hacer antes, después o a la vez.
Guía aparte, con el mismo estilo y todos los enlaces:
👉 [`GUIA-TIENDAS.md`](GUIA-TIENDAS.md)

En resumen, y en este orden:

| Qué | Cuándo |
|---|---|
| Decidir 4 cosas (tu nombre visible, si eres «comerciante», el móvil Android prestado y si Google o Apple contestaron) | Antes de pagar nada |
| **Crear la cuenta de Google Play** (25 $, una vez) | **Hoy mismo**: la verificación tarda |
| **Crear la cuenta de Apple** (99 $/año, desde la app Apple Developer del iPhone) | **Hoy mismo**: la verificación tarda |
| Cuenta de prueba para los revisores | Cuando quieras (no necesita el dominio) |
| Claude prepara y compila la app de cada tienda | Con tu orden «compila para Play» / «compila para iPhone» |
| Google: 12 personas prueban la app 14 días | Lo más lento |
| Enviar a revisión y avisar a la gente | Al final |

---

## Si algo sale mal

| Pasa esto | Haz esto |
|---|---|
| `rwadar.app` dice «no disponible» | No compres otro; avisa a Claude. |
| No me llega el correo de verificación de Cloudflare | Mira en spam; en <https://dash.cloudflare.com/profile> pulsa *Resend verification*. |
| En *Custom domains* no aparece `rwadar.app` como opción | Comprueba que la compra terminó (paso 1, último enlace). Si sí, captura a Claude. |
| `https://rwadar.app` no carga después de *Active* | Espera 10 minutos y prueba en otra pestaña o en el móvil con datos (sin wifi). Sigue igual: captura a Claude. |
| No puedo entrar con mi cuenta en `rwadar.app` | Entra en `rwadar.pages.dev`, que sigue igual, y avisa a Claude. |

## Lo que sigue igual

- `https://rwadar.pages.dev` funciona como siempre: nadie se queda fuera.
- La app de Android: sigue funcionando igual; más adelante se le cambian los
  enlaces a `rwadar.app` con una actualización automática.
- La base de datos, las cuentas y las contraseñas: no se tocan.

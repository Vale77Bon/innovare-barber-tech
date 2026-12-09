# Saulo & Amor Salón

Sistema web para la estética **Saulo & Amor Salón** (Puebla, México): sitio público para reservar citas, comprar productos y contratar membresías, más un panel de administración con indicadores, gráficas y reportes en Excel y PDF.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_17-4169E1?logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)
![Brevo](https://img.shields.io/badge/Brevo-0B996E?logo=brevo&logoColor=white)

**Sitio en línea:** https://saulo-amor-salon.vercel.app

> Proyecto académico del Taller de Ingeniería en Software, Instituto Tecnológico de Puebla. Empezó como *Innovare Barber Tech* (barbería) y se convirtió en el sistema de una estética; por eso el repositorio y algunas tablas conservan nombres de la versión original.

---

## Contenido

- [Capturas](#capturas)
- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Base de datos](#base-de-datos)
- [Correos electrónicos](#correos-electrónicos)
- [Ejecutar en local](#ejecutar-en-local)
- [Configurar Supabase desde cero](#configurar-supabase-desde-cero)
- [Despliegue en Vercel](#despliegue-en-vercel)
- [Reglas de negocio](#reglas-de-negocio)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Mejoras futuras](#mejoras-futuras)
- [Solución de problemas](#solución-de-problemas)
- [Equipo](#equipo)
- [Licencia](#licencia)

---

## Capturas

Las pantallas con sesión se tomaron con datos de ejemplo.

| Inicio | Reservar cita |
|---|---|
| ![Página de inicio](docs/capturas/inicio.png) | ![Reservar cita](docs/capturas/reservar.png) |

| Tienda en línea | Cita agendada |
|---|---|
| ![Tienda](docs/capturas/tienda.png) | ![Confirmación de cita](docs/capturas/cita-agendada.png) |

| Panel de administración | Generador de reportes |
|---|---|
| ![Panel de administración](docs/capturas/panel-admin.png) | ![Reportes](docs/capturas/reportes.png) |

---

## Funcionalidades

### Clientes

- **Registro e inicio de sesión** con verificación de correo obligatoria.
- **Catálogo de servicios** con precios: 21 servicios en 4 categorías (Cabello, Color, Tratamientos y Uñas).
- **Reservar cita**: calendario, estilista, horario (09:00 a 19:30 cada 30 min) y servicio. Las horas ocupadas se bloquean por estilista y se cobra un depósito de garantía del 10 %.
- **Mis citas**: reagendar o cancelar.
- **Tienda en línea**: 17 productos con filtros, carrito, datos de envío y 5 métodos de pago (tarjeta, PayPal, Mercado Pago, OXXO y SPEI), con folio `ORD-######`.
- **Mis pedidos**: historial con detalle, avance del pedido y referencia de pago pendiente.
- **Membresías** *Amor Esencial* ($349/mes) y *Amor VIP* ($599/mes) con descuentos automáticos.
- **Smart Mirror**: diagnóstico capilar con la cámara (demostrativo).
- **Correos de confirmación** automáticos para citas y pedidos.

### Administrador

- **Dashboard** con indicadores de citas, ingresos, pedidos, diagnósticos y membresías.
- Gestión de **citas** (completar o cancelar), **pedidos** (marcar pagado o cancelar), **diagnósticos** y **membresías y suscripciones**.
- **Gráficas** de ventas de servicios y productos de la semana, e ingresos por tipo (Chart.js).
- **Generador de reportes** con filtros por dominio, servicio, estilista, estado y fechas; incluye inferencias "SI… ENTONCES…" con decisiones sugeridas y exporta a **Excel** y **PDF**, con historial por folio `REP-AAAAMMDD-####`.

---

## Tecnologías

| Capa | Tecnología |
|---|---|
| Front-end | HTML5, CSS3 y JavaScript sin framework |
| Librerías (CDN) | `@supabase/supabase-js` 2, Chart.js 4.4.0, jsPDF 2.5.1, jsPDF-AutoTable 3.8.2, SheetJS (xlsx) 0.18.5, Font Awesome 6.4.0 |
| Tipografía | Cormorant Garamond (títulos) e Inter (texto), de Google Fonts |
| Autenticación | Supabase Auth (correo y contraseña, confirmación obligatoria) |
| Base de datos | PostgreSQL 17 en Supabase, con Row Level Security |
| Correo | Brevo: SMTP para la verificación de cuenta y API HTTP (desde la base con `pg_net`) para las confirmaciones |
| Hosting | Vercel, con despliegue automático desde GitHub |

---

## Arquitectura

No hay un servidor propio: las páginas son archivos estáticos servidos por Vercel y el navegador habla directamente con Supabase. La seguridad la aplican las políticas RLS dentro de la base de datos.

```mermaid
flowchart LR
    N["Navegador<br/>cliente o admin"] -->|"1. pide páginas"| V["Vercel<br/>HTML, CSS, JS"]
    G["GitHub<br/>este repositorio"] -->|"despliegue automático"| V
    N -->|"2. supabase-js"| A["Supabase Auth"]
    N -->|"2. REST + RLS"| D[("PostgreSQL 17")]
    A -->|"SMTP"| BS["Brevo SMTP"]
    D -->|"triggers + pg_net"| BA["Brevo API"]
    BS -->|"verificación"| C["Correo del cliente"]
    BA -->|"confirmaciones"| C
```

---

## Estructura del proyecto

```text
.
├── index.html                  # Inicio: servicios, membresías, equipo, ubicación
├── login.html                  # Iniciar sesión y registro
├── reservas.html               # Reservar cita
├── mis-citas.html              # Citas del cliente (reagendar / cancelar)
├── tienda.html                 # Tienda en línea
├── mis-pedidos.html            # Historial de compras
├── escaneo-ar.html             # Smart Mirror
├── dashboard-admin.html        # Panel de administración
├── aviso-privacidad.html       # Aviso de privacidad
├── assets/
│   ├── css/                    # Estilos (global.css define colores y tipografías)
│   ├── js/
│   │   ├── supabase.js         # Conexión a Supabase (URL + clave anon)
│   │   ├── main.js             # Menú, sesión y cerrar sesión
│   │   ├── tienda.js           # Catálogo, carrito y compra
│   │   └── reportes-ontologia.js  # Generador de reportes
│   ├── data/productos.json     # Catálogo de la tienda
│   └── img/                    # Logotipo y fotos de productos
├── supabase-schema.sql         # Esquema original (solo referencia)
├── catalogo-servicios.sql      # 21 servicios del salón
├── seguridad-supabase.sql      # Funciones, índices y políticas RLS
├── crear-admin.sql             # Alta de la cuenta administradora
├── docs/capturas/              # Imágenes de este README
└── vercel.json                 # Configuración de Vercel
```

**Archivos de la versión anterior que ya no usa ninguna página:** `server/`, `checkout.html`, `assets/js/checkout.js`, `assets/js/reservas.js`, `assets/js/admin.js`, `assets/js/supabase-client.js` y `assets/data/db_simulada.json`.

---

## Base de datos

### Modelo entidad-relación

```mermaid
erDiagram
    USUARIOS ||--o{ CITAS : reserva
    USUARIOS ||--o{ PEDIDOS : compra
    USUARIOS ||--o{ SUSCRIPCIONES : contrata
    USUARIOS ||--o{ DIAGNOSTICOS_3D : recibe
    BARBEROS ||--o{ CITAS : atiende
    SERVICIOS ||--o{ CITAS : "se reserva"
    MEMBRESIAS ||..o{ SUSCRIPCIONES : "plan = nombre"

    USUARIOS {
        uuid id PK "mismo id que auth.users"
        text nombre
        text email UK
        text telefono
        text rol "cliente | admin"
        timestamptz fecha_registro
        boolean activo
    }
    BARBEROS {
        uuid id PK
        uuid usuario_id FK "opcional"
        text nombre
        text especialidad
        text rol_barberia
        numeric rating
        int experiencia
        boolean activo
    }
    SERVICIOS {
        uuid id PK
        text nombre
        numeric precio
        int duracion_min
        text categoria
        text descripcion
        boolean activo
    }
    CITAS {
        uuid id PK
        uuid cliente_id FK
        uuid barbero_id FK
        uuid servicio_id FK
        date fecha
        time hora
        text estado "pendiente | confirmada | completada | cancelada"
        numeric deposito_garantia
        numeric precio_total
        numeric pendiente
        text metodo_pago
        timestamptz created_at
    }
    PEDIDOS {
        uuid id PK
        uuid cliente_id FK
        numeric total
        text metodo_pago "stripe | paypal | mercado | oxxo | spei"
        text estado "completado | pendiente | cancelado"
        text referencia_pago
        jsonb detalles "folio, items, envio"
        timestamptz created_at
    }
    MEMBRESIAS {
        uuid id PK
        text nombre
        numeric precio
        text periodo
        text regla_uso
        boolean activo
    }
    SUSCRIPCIONES {
        uuid id PK
        uuid cliente_id FK
        text plan
        numeric precio
        text estado "activa | cancelada"
        timestamptz fecha_inicio
    }
    DIAGNOSTICOS_3D {
        uuid id PK
        uuid cliente_id FK
        text forma_rostro
        text textura
        text densidad_capilar
        text cuero_cabelludo
        int salud_capilar
        jsonb estilos_recomendados
        jsonb recomendaciones
        timestamptz fecha
    }
```

- La tabla `barberos` guarda a las **estilistas**; conserva el nombre de la versión de barbería para no romper el código.
- `suscripciones.plan` guarda el **nombre** del plan, no una llave hacia `membresias`.
- Los **productos** no están en la base: viven en `assets/data/productos.json`.
- `reportes_generados` es opcional: si existe, el panel guarda ahí los reportes además de en el navegador.

### Seguridad (Row Level Security)

| Tabla | Leer | Crear | Modificar |
|---|---|---|---|
| `usuarios` | Propia fila; admin, todas | Solo con rol `cliente` | Propia fila (nombre, teléfono, activo); admin, todas |
| `barberos`, `servicios` | Público | Solo desde el panel de Supabase | Solo desde el panel de Supabase |
| `citas` | Propias; admin, todas | A nombre propio | Propias o admin (solo fecha, hora, estado) |
| `pedidos` | Propios; admin, todos | A nombre propio | Solo admin (estado) |
| `suscripciones` | Propias; admin, todas | A nombre propio | Solo admin (estado)* |
| `diagnosticos_3d` | Propios; admin, todos | A nombre propio | — |
| `membresias` | Activas: público; todas: admin* | Solo desde el panel de Supabase | Solo admin (activo)* |

\* Requiere `permisos-admin-membresias.sql`.

### Funciones, índices y triggers

| Objeto | Descripción |
|---|---|
| `es_admin()` | `security definer`; verdadero si el usuario actual tiene `rol = 'admin'`. La usan las políticas. |
| `horarios_ocupados(p_desde date)` | Devuelve fecha, hora y estilista de las citas no canceladas, sin datos del cliente. |
| `citas_sin_empalme` | Índice único parcial `(barbero_id, fecha, hora) where estado <> 'cancelada'`: evita dobles reservas. |
| `idx_citas_fecha`, `idx_citas_cliente` | Índices de búsqueda. |
| `cita_correo_confirmacion` | Trigger `after insert` en `citas`: envía la confirmación de la cita. |
| `pedido_correo_confirmacion` | Trigger `after insert` en `pedidos`: envía la confirmación del pedido. |
| `correo_config()`, `enviar_correo()` | Configuración y envío por la API de Brevo; la clave se lee de Vault (`brevo_api_key`). |

---

## Correos electrónicos

| Correo | Disparador | Vía |
|---|---|---|
| Confirma tu cuenta | Registro (Supabase Auth) | SMTP de Brevo (`smtp-relay.brevo.com:587`) |
| Confirmación de cita | `insert` en `citas` | API de Brevo con `pg_net` |
| Confirmación de pedido | `insert` en `pedidos` | API de Brevo con `pg_net` |

Para comprobar los envíos de la API:

```sql
select status_code, content::text, created
from net._http_response
order by created desc
limit 5;
```

---

## Ejecutar en local

Requisitos: un navegador y cualquier servidor estático (Python 3, Node o la extensión Live Server de VS Code).

```bash
git clone https://github.com/Vale77Bon/innovare-barber-tech.git
cd innovare-barber-tech

# Opción 1: Python
python -m http.server 8000

# Opción 2: Node
npx serve .
```

Abre http://localhost:8000.

> **Ojo:** en local el sitio usa la **misma base de datos de Supabase** que producción (`assets/js/supabase.js`). Las reservas y compras de prueba se guardan de verdad. Usa una cuenta de prueba o un proyecto de Supabase aparte.

Para apuntar a otro proyecto de Supabase, cambia en `assets/js/supabase.js` la URL del proyecto y la clave **anon** (en Supabase: *Project Settings → API*). Nunca pongas la clave `service_role` en el código.

---

## Configurar Supabase desde cero

1. **Crear el proyecto** en [supabase.com](https://supabase.com) y copiar la URL y la clave anon a `assets/js/supabase.js`.
2. **Crear las tablas.** `supabase-schema.sql` tiene la estructura original, pero también datos de la barbería y desactiva RLS en varias tablas. Úsalo solo como base y ejecuta después los scripts de seguridad.
3. **Ejecutar en el SQL Editor, en este orden:**
   1. `catalogo-servicios.sql`: los 21 servicios.
   2. `seguridad-supabase.sql`: funciones, índice anti-empalme y políticas RLS.
   3. `permisos-admin-membresias.sql`: permisos del admin sobre planes y suscripciones.
   4. `correos-confirmacion.sql`: funciones y triggers de los correos (requiere el paso 5).
4. **Autenticación** (*Authentication*):
   - *Sign In / Providers*: activar **Allow new users to sign up** y **Confirm email**.
   - *Emails → SMTP Settings*: SMTP de Brevo (host `smtp-relay.brevo.com`, puerto `587`, usuario y clave SMTP de Brevo, remitente verificado).
   - *URL Configuration*: **Site URL** `https://saulo-amor-salon.vercel.app` y la redirección `https://saulo-amor-salon.vercel.app/login.html`.
5. **Clave de Brevo en Vault:**
   ```sql
   select vault.create_secret('xkeysib-TU-CLAVE', 'brevo_api_key');
   ```
6. **Cuenta administradora:** seguir `crear-admin.sql` (registrar la cuenta, confirmarla y asignar `rol = 'admin'` en `auth.users.raw_user_meta_data` y en `public.usuarios`).

---

## Despliegue en Vercel

1. Importa el repositorio en Vercel (*Add New → Project*).
2. Framework preset: **Other**. No necesita comando de compilación.
3. Revisa la rama de producción en *Settings → Git → Production Branch*.
4. Cada `push` a esa rama publica el sitio; las demás ramas generan una vista previa.
5. Para revertir: *Deployments* → despliegue anterior → **Promote to Production**.

---

## Reglas de negocio

| Regla | Valor |
|---|---|
| Horario de reservas | 09:00 a 19:30, cada 30 minutos |
| Depósito de garantía | 10 % del precio final del servicio |
| Cancelación | El cliente pierde el depósito |
| Envío de la tienda | $59 MXN; gratis desde $500 |
| Amor Esencial ($349/mes) | Brushing y diagnóstico capilar sin costo, prioridad de agenda jueves a sábado |
| Amor VIP ($599/mes) | 15 % de descuento en servicios y tienda |
| Pedidos con tarjeta, PayPal o Mercado Pago | Quedan `completado` |
| Pedidos con OXXO o SPEI | Quedan `pendiente` hasta que el admin confirma el pago |

---

## Limitaciones conocidas

- **Pagos simulados:** no hay pasarela real; las referencias de OXXO y SPEI son generadas.
- **Smart Mirror demostrativo:** usa la cámara, pero el diagnóstico se genera al azar.
- **Inventario fijo:** vender no descuenta el `stock` de `productos.json`.
- **Membresías sin cobro recurrente,** y el descuento se toma de `localStorage`, así que no aplica en otro dispositivo.
- **Supabase plan Free:** el proyecto se pausa por inactividad o por exceder la cuota, y no tiene respaldos automáticos.
- **Sin "Olvidé mi contraseña"** en el sitio; la recuperación se envía desde Supabase.

---

## Mejoras futuras

- [ ] Pasarela de pago real (Stripe, Mercado Pago o Conekta) con webhooks.
- [ ] Leer la membresía desde `suscripciones` en lugar de `localStorage`.
- [ ] Pasar los productos a una tabla con control de inventario.
- [ ] Estados de pedido separados: pagado, enviado, entregado.
- [ ] Recuperación de contraseña en el sitio.
- [ ] Recordatorios de cita por correo o WhatsApp.
- [ ] Cuentas para estilistas con su agenda del día.

---

## Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| Nadie puede iniciar sesión y no cargan servicios | Proyecto de Supabase pausado | En Supabase: revisar *Usage* y pulsar **Restore project** |
| No llega el correo de verificación | Spam, límite de Brevo (300/día en plan Free) o SMTP mal configurado | Revisar *Authentication → Logs* y los registros de Brevo |
| "duplicate key … citas_sin_empalme" | Esa estilista ya tiene cita a esa hora | Elegir otra hora |
| La tienda aparece vacía | Error de sintaxis en `productos.json` | Validar el JSON |
| El admin entra al Inicio y no al panel | Falta `rol: admin` en los metadatos de la cuenta | Ver `crear-admin.sql` |
| No salen confirmaciones | Remitente no verificado o falta `brevo_api_key` en Vault | Revisar `net._http_response` |

---

## Equipo

Taller de Ingeniería en Software, Instituto Tecnológico de Puebla:

- Julio Osvaldo Bravo Durán
- Valentín Hernández Molina
- Israel Javier León
- Jean Carlo Galván Acosta
- Juan David Tecuatl Reyes

**Saulo & Amor Salón**: 5 Sur y 33 Poniente 316, junto al Oxxo, Av. 33 Pte., C.P. 72420, Puebla, Pue. Tel. 222 505 4935.

---

## Licencia

Proyecto académico desarrollado para Saulo & Amor Salón. Todos los derechos reservados; no se permite su uso comercial sin autorización del salón y del equipo de desarrollo.

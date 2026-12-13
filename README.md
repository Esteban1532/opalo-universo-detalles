# Universo Detalles: tienda en línea

Tienda en línea de Universo Detalles, una tienda de regalos, peluches y sorpresas en Tocancipá (Colombia). Los clientes ven el catálogo por categorías, arman su carrito y hacen el pedido; el administrador gestiona productos, inventario y ventas desde su propio panel.

**Sitio en línea:** https://opalo-universo-detalles.vercel.app

## Funcionalidades

- Catálogo con filtros por categoría (peluches, dulcería, bolsos, mugs y termos, juguetería, tecnología, entre otras).
- Registro e inicio de sesión de clientes, con contraseñas cifradas con bcrypt.
- Carrito de compras y proceso de pago que registra la venta y descuenta el inventario.
- Aviso por correo al administrador cada vez que se hace una venta.
- Panel de administración protegido con un código de un solo uso enviado al correo: productos, stock, ventas y usuarios.
- Recuperación de contraseña con enlace temporal (expira en una hora) enviado con Resend.
- Contacto directo por WhatsApp, ubicación y redes sociales.

## Tecnologías

| Parte | Tecnología |
| --- | --- |
| Aplicación web | Next.js 16 (App Router), React 19, TypeScript |
| Estilos | Tailwind CSS 4, íconos de Lucide |
| API | Route Handlers de Next.js (`app/api`) |
| Base de datos | PostgreSQL en Supabase, con el cliente `pg` |
| Seguridad | bcrypt para contraseñas, tokens aleatorios para recuperación y código temporal para el administrador |
| Correo | Nodemailer (Gmail) y Resend |
| Despliegue | Vercel |

## Estructura

```
app/
├── page.tsx                  tienda: catálogo, carrito y pago
├── admin/page.tsx            panel de administración
├── reset-password/page.tsx   cambio de contraseña
└── api/
    ├── auth/                 registro, login, código de administrador y recuperación de contraseña
    ├── productos/            listado, edición y venta de productos
    ├── carrito/              limpieza del carrito
    ├── checkout/             registro de la compra y aviso por correo
    ├── ventas/               consulta y gestión de ventas
    └── usuarios/             listado de usuarios
public/                       logo e imágenes
```

## Ejecución local

Requisitos: Node.js 20 o superior y una base de datos PostgreSQL (por ejemplo, un proyecto de Supabase).

```bash
npm install
cp .env.example .env.local   # y llena los valores
npm run dev
```

La aplicación queda en http://localhost:3000.

## Variables de entorno

Todas están descritas en [`.env.example`](.env.example). Ningún correo, contraseña o clave va escrito en el código: se leen de `.env.local` en local y de Settings > Environment Variables en Vercel.

| Variable | Uso |
| --- | --- |
| `PG_HOST`, `PG_PORT`, `PG_USER`, `PG_PASSWORD`, `PG_DATABASE` | Conexión a PostgreSQL |
| `CORREO_PASS_APP` | Contraseña de aplicación de Gmail de la cuenta remitente |
| `CORREO_REMITENTE` | Cuenta de Gmail que envía los correos |
| `CORREO_AVISOS` | Correo que recibe los avisos de venta |
| `RESEND_API_KEY` | Clave de Resend para la recuperación de contraseña |

## Despliegue

La aplicación está desplegada en Vercel. Para publicar en otro entorno basta con importar el repositorio en Vercel y cargar las variables de entorno anteriores.

## Autor

Esteban Reinoso, desarrollador de software. [GitHub](https://github.com/Esteban1532) · [LinkedIn](https://www.linkedin.com/in/estebanreinoso-779295346)

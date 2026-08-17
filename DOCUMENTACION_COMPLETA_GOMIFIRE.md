# 📘 DOCUMENTACIÓN COMPLETA DEL PROYECTO GOMIFIRE

## 1. RESUMEN EJECUTIVO
**GomiFire** es una aplicación web progresiva y moderna para la comercialización de dulces enchilados y frutas. El proyecto fue modernizado totalmente a partir de una estructura estática hacia un sistema reactivo, responsivo y altamente optimizado utilizando **React 19, TypeScript, Vite y Tailwind CSS v4**, conectado en tiempo real a **Firebase Firestore y Firebase Storage**.

---

## 2. STACK TECNOLÓGICO Y ARQUITECTURA

- **Core Frontend:** React 19 + TypeScript.
- **Embalador y Servidor de Desarrollo:** Vite 6.
- **Sistema de Estilos:** Tailwind CSS v4 (vía `@tailwindcss/vite`).
- **Iconografía Vectorial:** Lucide Icons (`lucide-react`).
- **Base de Datos y Almacenamiento:**
  - **Firebase Firestore:** Base de datos NoSQL en tiempo real para productos, pedidos, configuración y finanzas.
  - **Firebase Storage:** Almacenamiento de archivos multimedia e imágenes locales de productos.
- **Fuentes Tipográficas:** Google Fonts (`Baloo 2` y `Space Grotesk`).
- **Integración de Envíos:** API de WhatsApp con payload de mensaje formateado + API de Geolocalización GPS + Google Maps.

---

## 3. SISTEMA DE DISEÑO UI/UX: "STICKER DE DULCE ENCHILADO CALLEJERO EN PAPEL KRAFT"

La interfaz sigue un concepto gráfico neobrutalista saturado que simula etiquetas adhesivas troqueladas sobre bolsas impresas de dulces.

### Paleta de Colores Planos (Sin Gradientes Suaves ni Blur):
- **`#F3E3BE` Papel Kraft:** Fondo general claro con textura gráfica de trama de puntos (*halftone dots pattern*).
- **`#161311` Tinta Casi-Negra:** Contornos gruesos de 3px, sombras duras y tipografía principal.
- **`#E8291D` Chile Red:** Color primario para el título, marcas destacadas y botones principales.
- **`#FF2D78` Chicle / Hot Pink:** Color secundario para insignias de descuento (`-20%`) y botones de eliminación.
- **`#B4DE3A` Lima Ácida:** Indicadores de disponibilidad de inventario, stock y confirmación de pedidos.
- **`#FFC72C` Mango:** Etiquetas de categorías, sellos de encabezado y botones de edición.

### Tipografía:
- **`Baloo 2` (Extra Bold):** Títulos troquelados, encabezados de menú y nombres de dulces.
- **`Space Grotesk`:** Cuerpo de texto, formulario de pedidos, precios numéricos y datos de auditoría.

### El Elemento Firma (Sticker Recortado):
- Todas las tarjetas, modales y botones poseen un contorno negro grueso (`border-3 border-[#161311]`) y una **sombra dura desplazada sin desenfoque** (`shadow-[4px_4px_0px_#161311]`).
- **Animación de Sello:** Al presionar cualquier botón o tarjeta, la sombra colapsa (`translate-x-1 translate-y-1 shadow-none`), dando la sensación táctil de estar estampando un sello.

---

## 4. ESTRUCTURA DE ARCHIVOS Y DIRECTORIOS

```
gomifire/
├── public/
│   ├── gomifire.jpg          # Logo oficial de la marca
│   └── _redirects            # Regla SPA de redirección 200 para Netlify
├── src/
│   ├── components/
│   │   ├── Admin/
│   │   │   ├── AdminDashboard.tsx   # Contenedor principal del panel admin (Sidebar + Tabs)
│   │   │   ├── AdminFinances.tsx    # Dashboard estadístico, KPIs, ranking y auditoría
│   │   │   ├── AdminOrders.tsx      # Gestión de pedidos, mapa GPS y control de stock
│   │   │   └── AdminProducts.tsx    # Catálogo, modales y subida local de imágenes
│   │   ├── Cart.tsx                 # Modal de pedido desplegable (Bottom Sheet Móvil)
│   │   ├── DesktopCart.tsx          # Widget de resumen de pedido lateral (Desktop 2-Cols)
│   │   ├── FloatingCartBar.tsx      # Barra flotante de carrito fija en la parte inferior
│   │   ├── Footer.tsx               # Redes sociales y contacto (Sin candado visible)
│   │   ├── Header.tsx               # Cabecera con gatillo secreto en el título GOMIFIRE
│   │   ├── Login.tsx                # Modal de login admin (Contraseña única)
│   │   └── ProductCard.tsx          # Tarjeta de producto (Fila horizontal en móvil / Vertical en PC)
│   ├── config/
│   │   └── firebase.ts              # Configuración e inicialización de Firestore, Auth y Storage
│   ├── types/
│   │   └── index.ts                 # Definiciones de TypeScript (Product, Order, Expense, etc.)
│   ├── App.tsx                      # Componente raíz con diseño responsivo móvil/escritorio
│   ├── index.css                    # Clases globales, fuentes y utilidades de Tailwind v4
│   └── main.tsx                     # Punto de entrada de React 19
├── index.html                       # Documento HTML principal
├── package.json                     # Dependencias y scripts del proyecto
├── tsconfig.json                    # Configuración de TypeScript
└── vite.config.ts                   # Configuración de Vite con plugin Tailwind
```

---

## 5. MÓDULOS Y FUNCIONALIDADES

### 📱 A. Tienda del Cliente (Storefront)
1. **Navegación por Categorías Divididas:**
   - La página principal despliega **todos los dulces divididos por categorías** (`CON GOMITAS`, `SIN GOMITAS`, etc.).
   - Barra superior de categorías fija (*Sticky Navigation Bar*) con animación de desplazamiento suave (*smooth scroll*) al pulsar cualquier etiqueta.
2. **Experiencia Móvil (< lg):**
   - Tarjetas de producto en disposición horizontal limpia.
   - Barra flotante de notificación de carrito fija en la parte inferior con animación de pulso al añadir productos.
   - Al tocar "Ver Pedido", se desliza un modal emergente (*Bottom Sheet*) para completar la orden.
3. **Experiencia Escritorio (>= lg):**
   - Diseño responsivo en 2 columnas (`max-w-6xl`):
     - **Columna Izquierda (Fija):** Cabecera, Navegación de categorías, Widget de pedido en tiempo real (`DesktopCart`) y enlaces a redes.
     - **Columna Derecha:** Catálogo en cuadrícula multicolumna (`grid-cols-2`).
4. **Checkout y WhatsApp:**
   - Selección de método de pago (Efectivo / Transferencia).
   - Botón de envío de ubicación GPS con vista previa en mapa de Google Maps.
   - Generación automática del mensaje estructurado enviando el pedido directamente al WhatsApp comercial (`+57 314 8969941`).

---

### 🔒 B. Módulo de Administración Secreto
1. **Gatillo de Acceso Infranqueable:**
   - El acceso al panel está **completamente oculto** (sin botones de candado ni pistas visuales).
   - Se activa **únicamente tocando 5 veces seguidas el título escrito "GOMIFIRE"** en la cabecera. El texto no posee animación al presionar para no dar pistas.
2. **Autenticación por Contraseña Única:**
   - No requiere correo electrónico. Solicita únicamente la clave de administrador guardando la sesión en `localStorage` (`admin_session`).
3. **Gestión de Pedidos (`AdminOrders.tsx`):**
   - Filtros de historial por fecha ("Hoy", "Ayer", "Últimos 3 Días", "Semana Pasada", "Rango Personalizado").
   - Botón de confirmación que descuenta automáticamente las unidades del inventario en Firestore.
   - Enlace directo al GPS en Google Maps para logística de entregas.
4. **Inventario y Subida Local de Fotos (`AdminProducts.tsx`):**
   - Creación, edición y eliminación de productos.
   - **Subida de Imágenes Locales:** Botón para seleccionar fotos directamente desde la galería del celular o computador.
   - **Compresión WebP Automática:** Procesa la imagen en el navegador a WebP optimizado (~25 KB) para evitar bloqueos CORS y cargar de forma instantánea.
5. **Análisis Financiero y Estadísticas (`AdminFinances.tsx`):**
   - **KPIs:** Ventas Totales, Costo de Reinversión, Ganancia Limpia, Margen Neto (%) y Ticket Promedio por Cliente.
   - **Ranking de Dulces Más Vendidos:** Tabla de posiciones en tiempo real con unidades vendidas, ingresos por producto y barras de progreso visuales.
   - **Gráficos de Métodos de Pago:** Porcentaje comparativo entre Efectivo y Transferencias.
   - **Cajas Independientes:** Control de Gastos Generales y Caja de Domicilios/Moto.

---

## 6. GUÍA DE EXPORTACIÓN Y DESPLIEGUE EN NETLIFY

### Opción 1: Despliegue Manual por Arrastrar y Soltar (Drag & Drop)

1. Abre la terminal en la raíz de tu proyecto y ejecuta el comando de compilación:
   ```bash
   npm run build
   ```
2. Este comando creará la carpeta **`dist/`** en la raíz del proyecto.
3. Entra a tu cuenta en [Netlify](https://app.netlify.com/).
4. Ve a la pestaña **Sites** y busca la zona que dice **"Drag and drop your site output folder here"**.
5. Arrastra la carpeta **`dist`** generada directamente sobre la ventana de Netlify. ¡Tu sitio estará en línea en segundos!

---

### Opción 2: Despliegue Automático mediante Git (Recomendado)

1. Sube tu código a GitHub, GitLab o Bitbucket.
2. En Netlify, selecciona **"Add new site"** -> **"Import an existing project"**.
3. Conecta tu repositorio de Git y configura las siguientes opciones de construcción:
   - **Build Command:** `npm run build`
   - **Publish Directory:** `dist`
4. Haz clic en **Deploy Site**. Netlify compilará el proyecto automáticamente cada vez que hagas un `git push`.

---

### ⚠️ Archivo de Redirección SPA para Evitar Errores 404
El proyecto incluye el archivo `public/_redirects` con la regla:
```text
/*    /index.html   200
```
Esto garantiza que al recargar la página o al navegar entre secciones en Netlify no se produzcan errores 404.

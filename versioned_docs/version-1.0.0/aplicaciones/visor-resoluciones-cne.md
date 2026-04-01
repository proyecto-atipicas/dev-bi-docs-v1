---
sidebar_position: 1
title: Visor de Resoluciones CNE
---

# Visor de Resoluciones CNE

**Documentación Técnica del Proyecto**

| | |
|--|--|
| **Versión** | 1.0 |
| **Tecnología** | Python 3.12+ / Flet 0.25 / SQLite 3 |
| **Audiencia** | Equipo de Desarrollo Interno |

Aplicación de escritorio desarrollada con **Flet** (framework Python basado en Flutter) para el **Consejo Nacional Electoral de Colombia**. Permite consultar, filtrar, previsualizar y descargar resoluciones y credenciales electorales almacenadas en una base de datos SQLite y en disco local.

| Componente | Versión |
|------------|---------|
| Python | 3.12+ |
| Flet | 0.25.2 |
| SQLite | 3 |
| pypdfium2 | Latest |
| Pillow (PIL) | Latest |
| PyInstaller | Latest |

---

## 1. Descripción General

Aplicación de escritorio desarrollada con Flet (framework Python basado en Flutter) para el Consejo Nacional Electoral de Colombia. Permite consultar, filtrar, previsualizar y descargar resoluciones y credenciales electorales almacenadas en una base de datos SQLite y en disco local.

---

## 2. Tecnologías Utilizadas

| Tecnología | Descripción |
|------------|-------------|
| **Flet 0.25.2** | Framework principal de la interfaz gráfica. Genera aplicaciones de escritorio multiplataforma usando Flutter como motor de renderizado y Python como lenguaje de lógica. |
| **SQLite 3** | Base de datos embebida que almacena resoluciones, credenciales, elecciones y organizaciones políticas. No requiere servidor; la app se conecta directamente al archivo `.sqlite`. |
| **pypdfium2** | Binding de Python para PDFium (motor de PDF de Google Chrome). Se usa para renderizar cada página de un PDF a imagen PNG dentro del previsualizador integrado, sin depender de visores externos. |
| **Pillow (PIL)** | Librería de procesamiento de imágenes. Complementa a pypdfium2 para convertir los bitmaps renderizados a imágenes PNG guardadas en disco temporal. |
| **PyInstaller** | Empaqueta la aplicación Python como un ejecutable `.exe` para distribución en Windows sin necesidad de instalar Python en la máquina destino. |
| **Python 3.12+** | Lenguaje base del proyecto. Se utilizan features modernas como type hints (`str | None`), f-strings, pathlib, y módulos estándar como `sqlite3`, `shutil`, `tempfile`. |

---

## 3. Estructura del Proyecto

El proyecto sigue una organización modular separando vistas, componentes, servicios, modelos y scripts de utilidad.

```
mi_app_flet/
├── main.py                   # Punto de entrada de la aplicación
├── config.py                 # Variables de configuración global
├── requirements.txt          # Dependencias del proyecto
├── main.spec                 # Spec de PyInstaller para empaquetado
│
├── app/
│   ├── state.py              # Estado compartido entre vistas
│   ├── theme.py              # Colores corporativos CNE
│   ├── assets/               # Recursos estáticos (iconos, logo, fondo)
│   ├── components/           # Componentes reutilizables de UI
│   │   ├── navbar.py
│   │   └── sidebar.py
│   ├── services/
│   │   ├── database.py       # Conexión y schema SQLite
│   │   └── api_service.py    # Placeholder API externa
│   └── views/
│       ├── splash_view.py
│       ├── resolutions_view.py
│       ├── credentials_view.py
│       ├── pdf_preview_view.py
│       └── settings_view.py
│
├── scripts/                  # Scripts de carga y utilidad
│   ├── load_credencial.py
│   ├── load_resolution.py
│   ├── load_eleccion.py
│   ├── load_org.py
│   ├── schema/create_indexes.sql
│   ├── disk/                 # Movimiento de archivos
│   └── normalizacion_disco/   # Normalización de rutas en BD
│
├── files/                    # CSVs de datos (no versionados)
├── docs/                     # Documentación HTML
├── build/                    # Salida PyInstaller
└── dist/                     # Ejecutable empaquetado
```

---

## 4. Patrón de Diseño y Arquitectura

### 4.1 Patrón principal: View-based Routing

La aplicación usa un patrón de **enrutamiento basado en vistas**. El archivo `main.py` contiene un controlador central `route_change()` que, según la ruta activa del navegador interno de Flet, instancia la vista correspondiente y la apila en `page.views`.

Cada vista es una función pura que recibe `page: ft.Page` y retorna un `ft.View` completo.

#### Flujo de rutas

| Ruta | Vista | Descripción |
|------|-------|-------------|
| `/splash` | splash_view.py | Pantalla de carga inicial (2 seg → /resolucion) |
| `/` o `/resolucion` | resolutions_view.py | Lista paginada de resoluciones con filtros |
| `/credenciales/[num]` | credentials_view.py | Credenciales asociadas a la resolución (parámetro num) |
| `/preview` | pdf_preview_view.py | Previsualizador PDF integrado (pypdfium2) |
| `/settings` | settings_view.py | Configuración (placeholder) |

### 4.2 Dual Data Source

El sistema soporta dos orígenes de datos configurables mediante `source_url` en `config.py`:

- **"DISK"** — Usa columnas `*_Disk` y la variable `DISK_ROOT` para construir rutas absolutas en disco local.
- **"S3"** — Usa columnas originales (`Image_Path`, `Url_Resolucion_Archivo`) y `BUCKET_PATCH` como raíz.

### 4.3 Conexiones por operación

Cada vista abre y cierra su propia conexión a la base de datos mediante `Database.connect()` / `Database.disconnect()`. Esto es seguro para callbacks ejecutados en hilos distintos (típico en Flet).

### 4.4 Estado compartido

El módulo `app/state.py` almacena variables mutables globales que necesitan pasar datos entre vistas sin usar la URL.

| Variable | Tipo | Descripción |
|----------|------|-------------|
| `current_preview_pdf_path` | str \| None | Ruta del PDF a previsualizar. Asignada por resolutions_view, leída por pdf_preview_view. |
| `preview_temp_files` | list[str] | Lista de PNGs temporales generados. Se limpian al abrir otro PDF. |

### 4.5 Layout común

Todas las vistas principales comparten un layout de **sidebar (220 px) + navbar + contenido central**.

---

## 5. Variables de Configuración

Archivo: `config.py`

| Variable | Tipo | Valor actual | Descripción |
|----------|------|--------------|-------------|
| `DB_PATH` | Path | G:\...\database.sqlite | Ruta absoluta al archivo SQLite en Google Drive compartido. |
| `BUCKET_PATCH` | Path | D:\bucket | Ruta base para archivos cuando source_url != DISK. |
| `source_url` | str | "DISK" | Origen de datos. "DISK" usa columnas *_Disk. Alternativa: "S3". |
| `DISK_ROOT` | str | "D:" | Letra de unidad para rutas como \ENTREGABLES\... cuando source_url == DISK. |

### 5.1 Colores del tema (app/theme.py)

| Constante | Hex | Uso |
|-----------|-----|-----|
| AZUL_CNE | #003893 | Color principal — Sidebar, encabezados |
| AMARILLO_CNE | #FCD116 | Color de acento |
| ROJO_CNE | #CE1126 | Alertas / énfasis |
| AZUL_OSCURO | #002F7A | Variante oscura del azul CNE |
| NEGRO | #000000 | Textos principales |

---

## 6. Base de Datos

**Motor:** SQLite 3 — Archivo único `database.sqlite` accedido con `sqlite3.Row` como row factory.

### 6.1 TBL_TEEL_Resolution

Almacena las resoluciones electorales.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| Id | INTEGER PK | Identificador único. |
| Num_Resolucion | TEXT | Número de la resolución (ej. "0465"). |
| Estado_Resolucion | TEXT | Estado (GENERADA, etc.). |
| Url_Resolucion_Archivo | TEXT | URL o ruta relativa en bucket/S3. |
| Url_Resolucion_Archivo_Disk | TEXT ★ | Ruta en disco local sin letra de unidad (columna añadida). |
| Fecha_Creacion | TEXT | Fecha de creación. |
| Fecha_Actualizacion | TEXT | Fecha de última actualización. |
| ID_Political_Organization | TEXT | FK a organización política. |
| ID_Non_Political_Organization | TEXT | FK a organización no política. |
| ID_Eleccion | TEXT | FK a elección. |
| Tipo_Resolucion | TEXT | Tipo (electoralActor, etc.). |
| Alcance_Resolucion | TEXT | Alcance (general, departamental, etc.). |

### 6.2 TBL_TEEL_Credencial

Almacena las credenciales (imágenes) asociadas a resoluciones.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| ID_Credential | TEXT PK | Identificador único de credencial. |
| Identification_Number | TEXT | Número de identificación de la persona. |
| Credential_Type | TEXT | Tipo de credencial. |
| Image_Path | TEXT | Ruta del archivo en bucket/S3. |
| Image_Path_Disk | TEXT ★ | Ruta en disco local sin letra de unidad (columna añadida). |
| Resolution_Number | TEXT | Número de resolución asociada. |
| ID_Eleccion | TEXT | FK a elección. |
| ID_Organizacion_Politica | TEXT | FK a organización política. |
| Cod_Departamento | TEXT | Código de departamento. |
| Cod_Municipio | TEXT | Código de municipio. |
| Created_At | TEXT | Fecha de creación. |
| Mostrar_Credencial | TEXT | Flag de visibilidad. |

### 6.3 Tablas catálogo

- **TBL_TEEL_Eleccion** — Campos principales: `ID_Eleccion`, `Des_Eleccion`.
- **TBL_TEEL_Organizacion_Politica** — Campos: `ID_Organizacion_Politica`, `Des_Organizacion_Politica`, `ID_Eleccion`, `Categoria`.

### 6.4 Índices (scripts/schema/create_indexes.sql)

| Índice | Propósito |
|--------|-----------|
| idx_resolution_id_eleccion | Búsqueda de resoluciones por elección. |
| idx_resolution_id_political_org | Búsqueda por organización política. |
| idx_resolution_num_resolucion | Búsqueda por número de resolución. |
| idx_resolution_url_disk | Índice sobre Url_Resolucion_Archivo_Disk. |
| idx_credencial_resolution_number | Credenciales por número de resolución. |
| idx_credencial_identification_number | Credenciales por identificación. |
| idx_credencial_image_path_disk | Índice sobre Image_Path_Disk. |
| idx_org_id_eleccion | Organizaciones por elección. |
| idx_org_categoria | Organizaciones por categoría. |

---

## 7. Componentes Reutilizables

### 7.1 Sidebar (sidebar.py)

Menú lateral izquierdo de **220 px** con fondo azul CNE (#003893).

- **Header:** Logo del CNE + botón hamburguesa.
- **Navegación:** Botones con iconos personalizados desde `assets/icons/` (con fallback a iconos Material).
- **Enlaces:** Resoluciones (`/resolucion`), Configuración (`/settings`).

### 7.2 Navbar (navbar.py)

Barra superior horizontal que muestra el título "Visor de Resoluciones". Se integra en todas las vistas principales.

### 7.3 Servicio Database (database.py)

Clase `Database` que encapsula la conexión SQLite:

- **connect()** — Abre conexión, configura `row_factory = sqlite3.Row` e inicializa schema.
- **disconnect()** — Cierra conexión.
- **connection** (property) — Devuelve conexión activa o la abre automáticamente.
- Por defecto usa `DB_PATH` de config; acepta ruta personalizada por parámetro.

---

## 8. Previsualizador de PDF

**Módulo:** `app/views/pdf_preview_view.py`

Renderiza cada página del PDF a imágenes PNG temporales usando **pypdfium2** y las muestra en un `Column` con scroll vertical.

### 8.1 Flujo de renderizado

1. El usuario pulsa el botón **PDF** en la lista de resoluciones.
2. `resolutions_view` resuelve la ruta y la guarda en `app.state.current_preview_pdf_path`.
3. Navega a `/preview`.
4. `pdf_preview_view` lee la ruta y abre el PDF con `pdfium.PdfDocument()`.
5. Renderiza cada página: `page.render(scale=1.5)` → `.to_pil()` → guarda PNG en tempfile.
6. Muestra las imágenes en secuencia con indicador "Página X de Y".

### 8.2 Controles de zoom

| Control | Acción | Límite |
|---------|--------|--------|
| + (Aumentar) | Multiplica el ancho por 1.25 | Máximo 250% |
| − (Reducir) | Divide el ancho por 1.25 | Mínimo 50% |
| Ancho base | 600 px por página | — |

---

## 9. Scripts de Carga y Utilidad

### 9.1 Carga de datos (CSV → SQLite)

| Script | CSV origen | Tabla destino |
|--------|------------|---------------|
| load_credencial.py | TBL_TEEL_Credencial.csv | TBL_TEEL_Credencial |
| load_resolution.py | TBL_TEEL_Resolution.csv | TBL_TEEL_Resolution |
| load_eleccion.py | TBL_TEEL_Eleccion.csv | TBL_TEEL_Eleccion |
| load_org.py | TBL_TEEL_Organizacion_Politica.csv | TBL_TEEL_Organizacion_Politica |

Los CSV se ubican en la carpeta `files/` (no versionada en Git). Los scripts crean las tablas si no existen y ejecutan **INSERT OR REPLACE** de cada fila.

### 9.2 Schema adicional

| Archivo | Propósito |
|---------|-----------|
| shema/addcolumns.sql | Añade columnas Image_Path_Disk y Url_Resolucion_Archivo_Disk. |
| schema/create_indexes.sql | Crea todos los índices para optimizar consultas. |

### 9.3 Movimiento de archivos en disco

| Script | Propósito |
|--------|-----------|
| disk/create-tree.py | Lista PNGs bajo D:\credenciales y D:\bucket generando árbol de texto. |
| disk/move_main_v1/v2/v3.py | Mueven archivos PNG de credenciales entre carpetas usando robocopy. |
| normalizacion_disco/move_files.py | Copia archivos de D:\credenciales a E:\bucket\credentials. |

---

## 10. Normalización de Rutas en Disco

Estos scripts vinculan los archivos físicos en disco con los registros en base de datos, llenando las columnas `*_Disk`.

### 10.1 Credenciales (add_path_credential/)

1. `create-tree.py` escanea el disco y genera `paths_credentials.txt` con rutas de archivos `.png`.
2. `add_path_credential.py` lee el TXT, extrae el nombre del archivo, lo busca en `Image_Path` de la BD y actualiza `Image_Path_Disk` con la ruta sin letra de unidad.

### 10.2 Resoluciones (add_path_resolution/)

1. `create-tree-resolution.py` escanea el disco y genera `path_resolution.txt` con rutas de archivos `.pdf`.
2. `add_path_resolution.py` lee el TXT, extrae el número de resolución del nombre del archivo usando regex y lo busca en `Num_Resolucion` de la BD.

### 10.3 Patrones regex para extracción de número de resolución

Se usan dos patrones con normalización Unicode (NFC) para cubrir variantes de acentuación:

| Patrón | Expresión regular | Ejemplo |
|--------|-------------------|---------|
| PATTERN_MODIF | `r"\bmodif\s+(\d{4})\b"` | "Resolución Modif 0197 ..." → 197 |
| PATTERN_RESOLUCION | `r"resoluci[oóò]n\s+(\d+)"` | "Resolución 1218 ASOCAFEVIC" → 1218 / "Resoluciòn 0022 Liberal Colombiano" → 22 |

Cubre variantes con acento agudo (ó), acento grave (ò), sin acento (o), y formas descompuestas de Unicode.

---

## 11. Flujo General de la Aplicación

| Paso | Etapa | Descripción |
|------|-------|-------------|
| 1 | Carga de datos | Los scripts `load_*.py` importan los CSV a SQLite. Se ejecutan una vez antes de usar la app. |
| 2 | Normalización de rutas | Los scripts `add_path_*` vinculan archivos físicos con registros en BD, llenando columnas *_Disk. |
| 3 | Inicio de la app | main.py inicia Flet, muestra el splash 2 segundos y navega a /resolucion. |
| 4 | Consultar resoluciones | El usuario filtra por número, elección u organización. La tabla paginada muestra los resultados. |
| 5 | Previsualizar PDF | Clic en icono PDF → la ruta se resuelve según source_url → se renderiza página por página. |
| 6 | Descargar resolución | Clic en descargar → diálogo 'Guardar como' → copia el archivo → SnackBar con botón para abrir carpeta. |
| 7 | Ver credenciales | Clic en el ojo → navega a `/credenciales/[num]` → tabla de credenciales con imagen, descarga individual y ZIP. |

---

*Documentación del proyecto Visor de Resoluciones CNE — Equipo de Desarrollo*

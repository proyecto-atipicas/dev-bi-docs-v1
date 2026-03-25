---
sidebar_position: 5
title: "04 — Foreign Tables"
---

# 04 — Foreign Tables (tablas de producción)

:::warning Importante
Las Foreign Tables **son** la producción. Cualquier query sobre ellas cruza por red hacia la base remota. No tienen índices locales. El FDW pushdown determina qué se filtra en remoto vs. localmente.
:::

## server_witness_parameters

### TBL_TEEL_Divipole

Catálogo maestro de puestos de votación (Divisiones Político-Electorales). Es la tabla de mayor volumen del sistema de parámetros.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `ID_Divipole` | varchar(50) PK | Identificador único del divipole |
| `Cod_Departamento` | varchar | Código departamento (2 dígitos) |
| `Cod_Municipio` | varchar | Código municipio (3 dígitos) |
| `Cod_Zona` / `Cod_Puesto` | varchar | Zona y puesto de votación |
| `Des_Departamento` / `Des_Municipio` | varchar | Descripciones geográficas |
| `Can_Votante_Femenino` / `Can_Votante_Masculino` | integer | Capacidad de votantes por sexo |
| `Total_Votante` | integer | Total votantes habilitados |
| `Can_Mesa` | varchar | Cantidad de mesas (usada en generate_series) |
| `Des_Comuna` | varchar | Descripción de la comuna |
| `Latitud` / `Longitud` | varchar | Coordenadas geográficas |
| `ID_Eleccion` | varchar(50) NOT NULL | Referencia a la elección activa |
| `ID_Versioning` | varchar(200) NOT NULL | Control de versión del registro |

### TBL_TEEL_Circunscripcion_Territorial

Circunscripciones territoriales por organización política. Define qué zonas geográficas puede cubrir cada partido.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `ID_Circunscripcion_Territorial` | varchar(500) PK | Identificador único |
| `Cod_Departamento` / `Cod_Municipio` | varchar(500) | Codificación geográfica |
| `ID_Organizacion_Politica` | varchar(50) | Partido político asociado |
| `ID_Eleccion` | varchar(50) NOT NULL | Elección a la que aplica |
| `Des_Circunscripcion_Territorial` | varchar(500) | Nombre de la circunscripción |
| `Cod_Citrep` / `Cod_Comuna` | varchar(500) | Códigos de representación |

### TBL_TEEL_Comision_Divipole

Asignación de comisiones escrutadoras a divipoles específicos.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `ID_Comision_Divipole` | varchar(50) PK | Identificador del registro |
| `Cod_Mesa` | varchar(10) | Mesa específica |
| `Cod_Depto` / `Cod_Mpio` / `Cod_Zona` / `Cod_Puesto` | varchar(10) | Jerarquía geográfica completa |
| `Cod_Comision_Auxiliar` / `Zona` / `Municipal` / `General` / `CNE` | varchar(50) | Códigos por nivel de comisión |
| `Comision_Auxiliar` / `Municipal` / `General` | varchar | Nombres de comisión |
| `ID_Eleccion` | varchar(50) NOT NULL | Elección activa |

## server_witness_witnesses

### TBL_TEEL_Testigo_Mesa

Registro de todos los testigos asignados a mesas de votación. Una de las tablas de mayor volumen transaccional.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `ID_Testigo_Mesa` | varchar(50) | Identificador único del testigo |
| `Cod_Depto` / `Cod_Mpio` / `Cod_Zona` / `Cod_Puesto` / `Cod_Mesa` | varchar(10) | Ubicación exacta de la mesa asignada |
| `ID_Estado_Testigo` | varchar(50) | FK → TBL_TEEL_Estado_Testigo |
| `Nombre_Apellido` | varchar(500) | Nombre completo del testigo |
| `Tipo_Testigo` | varchar(200) | PRINCIPAL o REMANENTE |
| `ID_Organizacion_Politica` | varchar(50) | Partido que lo postula |
| `Resolution_Number` | varchar(100) | Número de resolución que lo acredita |
| `ID_Eleccion` | varchar | Elección activa |
| `Asistir` | boolean | Flag de confirmación de asistencia |
| `Fecha_Hora_Postulacion` | timestamp | Momento de la postulación |

### TBL_TEEL_Testigo_Comision

Testigos asignados a comisiones escrutadoras (auxiliar, municipal, zonal, general, CNE).

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `ID_Testigo_Comision` | varchar | Identificador único |
| `Tipo_Testigo` | varchar | AUXILIAR, MUNICIPAL, ZONAL, GENERAL, CNE |
| `ID_Tipo_Comision` | varchar | FK → TBL_TEEL_Tipo_Comision |
| `ID_Comision_Escrutadora` | varchar | FK → TBL_TEEL_Comisiones (Cod_Comision) |
| `Cod_Departamento` / `Cod_Municipio` | varchar | Ámbito geográfico del testigo |
| `ID_Organizacion_Politica` | varchar | Partido que lo postula |
| `Resolution_Number` | varchar(100) | Número de resolución |
| `Asistir` | boolean | Flag de asistencia confirmada |

### TBL_TEEL_Electoral_Actor

Actores electorales principales: auditores, observadores nacionales e internacionales.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `Identification_Number` | varchar(50) | Cédula / Pasaporte del actor |
| `Full_Name` | varchar(250) | Nombre completo |
| `ID_Electoral_Actor_Type` | varchar(50) | FK → TBL_TEEL_Electoral_Actor_Type |
| `ID_Political_Organization` | varchar(50) | Organización que lo avala |
| `Department_Code` / `Municipality_Code` | varchar(10) | Ámbito geográfico |
| `ID_Election` | varchar(50) | Elección activa |
| `Status` | text | `accredited` \| `postulated` |
| `Postulation_Date` / `Accreditation_Date` | timestamp | Fechas del proceso |
| `Asistir` | boolean | Flag de asistencia confirmada |

## server_witness_documents

### TBL_TEEL_Credencial

Tabla de credenciales emitidas. Alta cardinalidad. Almacena ruta de imagen y código QR por credencial.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `ID_Credential` | varchar(50) PK | Identificador único de la credencial |
| `Identification_Number` | varchar(50) NOT NULL | Cédula del portador |
| `Credential_Type` | varchar(20) NOT NULL | `electoralActor` \| `testigo` |
| `Image_Path` | varchar(500) NOT NULL | Ruta a la imagen de la credencial |
| `QR_Code` | text NOT NULL | Contenido del código QR |
| `Created_At` | timestamptz NOT NULL | Fecha de emisión |
| `ID_Eleccion` | varchar(100) NOT NULL | Elección a la que pertenece |
| `Resolution_Number` | varchar(50) NOT NULL | Resolución que la ampara |
| `ID_Organizacion_Politica` | varchar(100) NOT NULL | Organización política |
| `Cod_Departamento` / `Cod_Municipio` / `Cod_Zona` / `Cod_Puesto` | varchar | Ámbito de la credencial |
| `Mostrar_Credencial` | boolean | Flag de visibilidad |

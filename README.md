Al día · Planificador de tareas
Aplicación web Full Stack para registrar, organizar y dar seguimiento a tareas mediante un tablero Kanban.

Al día permite crear tareas con nombre, descripción, responsable y fecha de entrega; organizarlas en tres estados; consultar el progreso general y personalizar la apariencia de la interfaz.
1. Funcionalidades
- Tablero Kanban: columnas Por hacer, En proceso y Completado.
- Gestión de tareas: creación, consulta, actualización y eliminación.
- Cambio de estado: botones de movimiento y funcionalidad de arrastrar y soltar.
- Bloqueo de tareas completadas: desde la interfaz, una tarea en estado Completado no se puede reabrir ni mover a otra columna.
- Confirmación de eliminación: solicita confirmación antes de eliminar una tarea.
- Indicadores: contadores por estado y porcentaje de progreso general.
- Fechas: visualización de fechas de entrega e identificación visual de tareas vencidas.
- Validación del formulario: campos obligatorios, longitudes mínimas y fecha de entrega no anterior al día actual.
- Notificaciones: mensajes de confirmación y error para las operaciones.
- Celebración: efecto de confeti y notificación cuando una tarea pasa a Completado.
- Personalización: modo claro/oscuro y cinco paletas: Océano, Atardecer, Bosque, Lavanda y Turquesa.
- Preferencias persistentes: la apariencia elegida se conserva en localStorage.
Persistencia: las tareas se almacenan en MySQL a través del backend. El navegador mantiene en localStorage las preferencias visuales; la colección de tareas se consulta al backend y se conserva en memoria durante el uso de la página.

2. Tecnologías
Frontend
Tecnología	Uso
HTML5	Estructura de la aplicación y formularios
CSS3	Estilos, diseño adaptable, temas y paletas
JavaScript ES2022	Lógica, módulos, eventos y comunicación con la API
Bootstrap 5.3	Componentes de interfaz, modales y menú
Bootstrap Icons	Iconografía
Google Fonts – Inter	Tipografía
Fetch API	Consumo de los servicios REST


Backend
Tecnología	Uso
Java 21	Lenguaje de programación
Spring Boot 4.2.0	Aplicación backend
Spring Web MVC	Creación de endpoints REST
Spring Data JPA	Acceso a datos
Hibernate	Implementación ORM utilizada por JPA
Jakarta Validation	Validación de datos
Gradle	Gestión de dependencias y ejecución
MySQL	Base de datos relacional


3. Arquitectura general
La solución está dividida en dos aplicaciones:
1. Frontend: presenta el tablero, captura los datos y consume la API mediante fetch.
2. Backend: recibe las solicitudes HTTP, ejecuta la lógica de negocio y persiste las tareas en MySQL.
Flujo de una operación:
Usuario
   |
   v
Frontend (HTML, CSS y JavaScript)
   |
   | HTTP / JSON - Fetch API
   v
API REST (Spring Web MVC)
   |
   v
Controller
   |
   v
Service
   |
   v
Repository (Spring Data JPA)
   |
   v
MySQL
El frontend traduce los nombres de campos y estados entre el modelo visual y el modelo del backend. Por ejemplo, POR_HACER se envía como PENDIENTE, EN_PROCESO como EN_PROGRESO y HECHO como COMPLETADO.
4. Estructura del proyecto
PLANIFICADOR ALDIA/
├── planificador-tareas/             # Frontend
│   ├── index.html
│   ├── README.md
│   ├── css/
│   │   ├── style.css
│   │   └── themes.css
│   ├── img/
│   └── js/
│       ├── api.js
│       ├── app.js
│       ├── board.js
│       ├── confetti.js
│       ├── config.js
│       ├── dates.js
│       ├── dom.js
│       ├── drag-drop.js
│       ├── form.js
│       ├── notifications.js
│       ├── storage.js
│       ├── task-manager.js
│       ├── task.js
│       ├── theme.js
│       └── validator.js
│
└── al-dia-backend/                  # Backend
    ├── build.gradle
    ├── settings.gradle
    └── src/
        └── main/
            ├── java/com/aldia/al_dia_backend/
            │   ├── AlDiaBackendApplication.java
            │   ├── config/
            │   │   └── CorsConfig.java
            │   ├── controller/
            │   │   └── TaskController.java
            │   ├── dto/
            │   │   └── TaskUpdateDTO.java
            │   ├── exception/
            │   │   ├── GlobalExceptionHandler.java
            │   │   └── TaskNotFoundException.java
            │   ├── model/
            │   │   └── Task.java
            │   ├── repository/
            │   │   └── TaskRepository.java
            │   └── service/
            │       ├── TaskService.java
            │       └── impl/
            │           └── TaskServiceImpl.java
            └── resources/
                └── application.properties
5. Organización del frontend
El frontend utiliza módulos bajo el espacio de nombres AlDia y carga los scripts en un orden definido desde index.html.
Archivo	Responsabilidad
config.js	Define estados, paletas, reglas y claves de almacenamiento
storage.js	Lee y escribe preferencias en localStorage
dom.js	Funciones auxiliares para consultar y crear elementos del DOM
dates.js	Formato y validaciones relacionadas con fechas
api.js	Solicitudes HTTP al backend y conversión de modelos
task.js	Representación de una tarea en el frontend
task-manager.js	Carga y administra tareas en memoria, coordinando operaciones con la API
validator.js	Valida los datos del formulario
form.js	Gestiona el formulario de creación de tareas
board.js	Renderiza las columnas, tarjetas, estadísticas y progreso
drag-drop.js	Implementa el movimiento de tarjetas mediante arrastrar y soltar
notifications.js	Notificaciones y confirmaciones
confetti.js	Animación de celebración
theme.js	Modo claro/oscuro y paletas de colores
app.js	Coordina eventos y operaciones principales de la aplicación


Validaciones del formulario
Campo	Regla implementada
Nombre	Más de 8 caracteres
Descripción	Más de 15 caracteres
Responsable	Más de 8 caracteres
Fecha de entrega	Obligatoria y no anterior al día actual
Estado	Debe pertenecer a los estados configurados


6. Organización del backend
El backend utiliza una arquitectura por capas para separar las responsabilidades:
Capa / clase	Responsabilidad
TaskController	Expone los endpoints REST y recibe solicitudes HTTP
TaskService	Define el contrato de las operaciones de negocio
TaskServiceImpl	Implementa las operaciones y coordina el repositorio
TaskRepository	Extiende JpaRepository<Task, Long> para acceder a los datos
Task	Entidad JPA que representa una tarea
TaskUpdateDTO	Transporta los campos opcionales de una actualización parcial
TaskNotFoundException	Excepción para tareas inexistentes
GlobalExceptionHandler	Centraliza respuestas de error para tareas no encontradas y errores de validación
CorsConfig	Configura el origen local permitido para consumir la API


Modelo de tarea
La entidad Task contiene los siguientes atributos:
Campo	Tipo Java	Descripción
id	Long	Identificador autogenerado
name	String	Nombre de la tarea
description	String	Descripción
assignedTo	String	Responsable
dueDate	LocalDate	Fecha de entrega
status	String	Estado de la tarea


Las restricciones de la entidad incluyen campos obligatorios y longitudes máximas para nombre, descripción, responsable y estado.
7. API REST
La ruta base configurada en el backend y utilizada por el frontend es:
http://localhost:8080/api/tasks
Método	Endpoint	Operación
GET	/api/tasks	Consultar todas las tareas
GET	/api/tasks/{id}	Consultar una tarea por ID
POST	/api/tasks	Crear una tarea
PUT	/api/tasks/{id}	Actualizar todos los campos de una tarea
PATCH	/api/tasks/{id}	Actualizar parcialmente una tarea
DELETE	/api/tasks/{id}	Eliminar una tarea


La eliminación exitosa devuelve HTTP 204 No Content. La búsqueda de una tarea inexistente se maneja con HTTP 404 Not Found. Los errores de validación de @Valid se responden con HTTP 400 Bad Request.
Ejemplo de JSON para crear una tarea
{
  "name": "Preparar presentación",
  "description": "Organizar las diapositivas para la exposición",
  "assignedTo": "Gabriela Cardona",
  "dueDate": "2026-12-10",
  "status": "PENDIENTE"
}
Estados del backend
Estado del frontend	Estado enviado al backend
POR_HACER	PENDIENTE
EN_PROCESO	EN_PROGRESO
HECHO	COMPLETADO


8. Requisitos previos
Para ejecutar el proyecto localmente se requiere:
- Java JDK 21.
- MySQL Server.
- Una herramienta para administrar MySQL, por ejemplo MySQL Workbench.
- Gradle Wrapper incluido en el backend (gradlew o gradlew.bat).
- Visual Studio Code u otro editor.
- Extensión Live Server o un servidor estático equivalente para el frontend.
- Navegador web moderno.
- Conexión a internet para cargar Bootstrap, Bootstrap Icons y Google Fonts desde CDN.
9. Instalación y ejecución local
Paso 1. Crear la base de datos
Inicia MySQL y ejecuta:
CREATE DATABASE task_planner_db;
Paso 2. Configurar la conexión
Abre:
al-dia-backend/src/main/resources/application.properties
La configuración incluida en el proyecto utiliza:
spring.application.name=al-dia-backend

spring.datasource.url=jdbc:mysql://localhost:3306/task_planner_db
spring.datasource.username=root
spring.datasource.password=
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

server.port=8080
Ajusta spring.datasource.username y spring.datasource.password de acuerdo con las credenciales de tu instalación de MySQL. No utilices credenciales vacías en entornos compartidos o de producción.

Con spring.jpa.hibernate.ddl-auto=update, Hibernate puede actualizar el esquema de la base de datos a partir de la entidad al iniciar la aplicación.
Paso 3. Ejecutar el backend
Desde una terminal, entra en la carpeta:
cd al-dia-backend
En macOS o Linux:
./gradlew bootRun
En Windows:
gradlew.bat bootRun
El backend queda configurado para escuchar en:
http://localhost:8080
Paso 4. Ejecutar el frontend
Abre la carpeta planificador-tareas en Visual Studio Code.
1. Instala o habilita la extensión Live Server.
2. Abre index.html.
3. Selecciona Open with Live Server.
4. Verifica que la dirección del navegador utilice el origen permitido:
http://127.0.0.1:5500
El frontend está configurado para consumir:
http://localhost:8080/api/tasks
El backend permite solicitudes CORS desde http://127.0.0.1:5500 para los endpoints /api/**. Si ejecutas Live Server con otro origen o puerto, tendrás que ajustar CorsConfig.java.
Paso 5. Probar el flujo
1. Crea una tarea desde el formulario.
2. Verifica que aparezca en la columna seleccionada.
3. Cambia su estado mediante los botones o arrastrando la tarjeta.
4. Recarga la página y confirma que las tareas se consultan nuevamente desde MySQL.
5. Elimina una tarea y verifica el resultado en el tablero y en la base de datos.
10. Persistencia de datos
- Tareas: se guardan en MySQL a través de Spring Data JPA.
- Colección en el frontend: TaskManager mantiene en memoria las tareas consultadas y actualiza esa colección con las respuestas del backend.
- Preferencias visuales: se guardan en localStorage.
Claves utilizadas por el frontend:
Clave	Uso
aldia:tema	Guarda el modo visual y la paleta seleccionada
aldia:tareas	Está definida en la configuración, pero la persistencia de tareas de la versión integrada se realiza en MySQL


11. Consideraciones técnicas
- La URL de la API está definida en planificador-tareas/js/api.js como http://localhost:8080/api/tasks; para desplegar el sistema en otro entorno debe configurarse la URL correspondiente.
- CORS está limitado al origen local http://127.0.0.1:5500.
- La interfaz bloquea el movimiento de tareas que ya están en Completado. Esta regla está implementada en el frontend; el backend no muestra una regla equivalente que impida modificar ese estado directamente mediante una petición HTTP.
- El proyecto no incluye autenticación ni autorización de usuarios en el código revisado.
- spring.jpa.hibernate.ddl-auto=update facilita el desarrollo local, pero para producción conviene administrar los cambios del esquema con migraciones.
- No se deben publicar contraseñas reales ni credenciales de base de datos en el repositorio.
12. Autora
Proyecto académico: Al día – Planificador de tareas.

Desarrollado como aplicación Full Stack con HTML, CSS, JavaScript, Java, Spring Boot, Spring Data JPA y MySQL.
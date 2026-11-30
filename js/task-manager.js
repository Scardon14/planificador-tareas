// Define la clase TaskManager dentro del espacio de nombres global AlDia.
AlDia.TaskManager = class TaskManager {

    // Inicializa el administrador de tareas con una colección vacía.
    constructor() {
        // Almacena las tareas que se consultan desde el backend.
        this.tasks = [];
    }

    // Consulta las tareas del backend y las carga en memoria.
    async load() {
        // Inicia un bloque para controlar posibles errores de comunicación.
        try {
            // Solicita al backend todas las tareas mediante la API.
            const tasks = await AlDia.Api.getAll();

            // Convierte cada objeto recibido en una instancia de AlDia.Task.
            this.tasks = tasks.map(item => new AlDia.Task(item));

            // Devuelve la colección de tareas cargadas.
            return this.tasks;

            // Captura cualquier error producido durante la consulta.
        } catch (error) {
            // Muestra el error en la consola para facilitar su diagnóstico.
            console.error("Error al cargar las tareas:", error);

            // Propaga el error para que app.js pueda gestionarlo.
            throw error;
        }
    }

    // Devuelve una copia de todas las tareas almacenadas en memoria.
    getAll() {
        // Utiliza el operador spread para no exponer el arreglo original.
        return [...this.tasks];
    }

    // Devuelve únicamente las tareas que pertenecen al estado solicitado.
    getByState(state) {
        // Filtra las tareas comparando el estado de cada una.
        return this.tasks.filter(task => task.estado === state);
    }

    // Busca una tarea utilizando su identificador.
    find(id) {
        // Compara los identificadores como texto para admitir IDs numéricos y strings.
        return this.tasks.find(task => String(task.id) === String(id));
    }

    // Crea una tarea nueva y la registra en el backend.
    async add(data) {
        // Construye una instancia de Task con los datos recibidos.
        const task = new AlDia.Task(data);

        // Envía la tarea al backend mediante una petición POST.
        const createdTask = await AlDia.Api.create(task);

        // Convierte la respuesta del backend en una instancia de Task.
        const newTask = new AlDia.Task(createdTask);

        // Agrega la tarea creada a la colección local en memoria.
        this.tasks.push(newTask);

        // Devuelve la tarea creada para que la interfaz pueda utilizarla.
        return newTask;
    }

    // Actualiza parcialmente una tarea existente.
    async update(id, changes) {
        // Busca la tarea que se desea modificar.
        const existingTask = this.find(id);

        // Comprueba si la tarea existe en la colección local.
        if (!existingTask) {
            // Detiene la operación si no encuentra la tarea.
            throw new Error("No se encontró la tarea con ID: " + id);
        }

        // Envía únicamente los campos modificados mediante PATCH.
        const updatedTask = await AlDia.Api.patch(id, changes);

        // Convierte la respuesta recibida en una instancia de Task.
        const task = new AlDia.Task(updatedTask);

        // Busca la posición de la tarea que se acaba de actualizar.
        const index = this.tasks.findIndex(item => String(item.id) === String(id));
        
        // Reemplaza la tarea anterior por la versión actualizada.
        this.tasks[index] = task;

        // Devuelve la tarea actualizada.
        return task;
    }

    // Elimina una tarea del backend y de la colección en memoria.
    async remove(id) {
        // Comprueba si la tarea existe en la colección local.
        const existingTask = this.find(id);

        // Devuelve false si la tarea no está registrada en memoria.
        if (!existingTask) {
            // Indica que no se encontró ninguna tarea para eliminar.
            return false;
        }

        // Solicita al backend eliminar la tarea mediante DELETE.
        await AlDia.Api.remove(id);

        // Actualiza la colección local excluyendo la tarea eliminada.
        this.tasks = this.tasks.filter(task => String(task.id) !== String(id));

        // Devuelve true para indicar que la eliminación fue exitosa.
        return true;
    }

    // Comprueba si una tarea se encuentra bloqueada por estar completada.
    isLocked(task) {
        // Obtiene la configuración de los estados del tablero.
        const states = AlDia.Config.STATES;

        // Compara el estado de la tarea con el último estado configurado.
        return task.estado === states[states.length - 1].id;
    }

    // Cambia el estado de una tarea y actualiza su posición en el tablero.
    async move(id, state, beforeId = null) {
        // Busca la tarea que se desea mover.
        const task = this.find(id);

        // Comprueba que la tarea exista y que no esté bloqueada.
        if (!task || this.isLocked(task)) {
            // Devuelve false cuando no se puede realizar el movimiento.
            return false;
        }

        // Comprueba que el estado de destino exista en la configuración.
        const validState = AlDia.Config.STATES.some(item => item.id === state);

        // Detiene la operación si el estado recibido no es válido.
        if (!validState) {
            // Devuelve false para indicar que el estado no está permitido.
            return false;
        }

        // Envía únicamente el nuevo estado al backend mediante PATCH.
        const updatedTask = await AlDia.Api.patch(id, { estado: state });

        // Convierte la respuesta del backend en una instancia de Task.
        const updated = new AlDia.Task(updatedTask);

        // Actualiza el estado de la tarea en memoria.
        Object.assign(task, updated);

        // Elimina temporalmente la tarea de su posición actual.
        this.tasks = this.tasks.filter(item => String(item.id) !== String(id));

        // Busca la posición de la tarea que servirá como reference.
        const index = this.tasks.findIndex(item => String(item.id) === String(beforeId));

        // Comprueba si no existe una tarea de reference.
        if (index === -1) {
            // Coloca la tarea al final de la colección.
            this.tasks.push(task);

            // Ejecuta esta alternativa cuando sí existe una referencia.
        } else {
            // Inserta la tarea antes de la posición encontrada.
            this.tasks.splice(index, 0, task);
        }

        // Devuelve true para indicar que el movimiento fue exitoso.
        return true;
    }
};

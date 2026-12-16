window.AlDia = window.AlDia || {};
AlDia.Api = (() => {
    const BASE_URL = "https://backend-planificador-tareas.onrender.com/api/tasks";
    function toFrontend(task) {
        return {
            id: task.id,
            nombre: task.name,
            descripcion: task.description,
            asignadoA: task.assignedTo,
            fechaDeEntrega: task.dueDate,
            estado: task.status === "PENDIENTE"
                ? "POR_HACER"
                : task.status === "EN_PROGRESO"
                    ? "EN_PROCESO"
                    : "HECHO"
        };
    }
    function toBackend(task) {
        return {
            name: task.nombre,
            description: task.descripcion,
            assignedTo: task.asignadoA,
            dueDate: task.fechaDeEntrega,
            status: task.estado === "POR_HACER"
                ? "PENDIENTE"
                : task.estado === "EN_PROCESO"
                    ? "EN_PROGRESO"
                    : "COMPLETADO"
        };
    }
    async function getAll() {
        const response = await fetch(BASE_URL);

        if (!response.ok) {
            throw new Error("No fue posible consultar las tareas");
        }

        const tasks = await response.json();

        return tasks.map(toFrontend);
    }

    // Crea una tarea nueva enviando sus datos al backend.
    async function create(task) {
        // Envía una petición POST con el contenido de la tarea en JSON.
        const response = await fetch(BASE_URL, {
            // Define el método HTTP para crear la tarea.
            method: "POST",
            // Indica que el contenido enviado está en formato JSON.
            headers: { "Content-Type": "application/json" },
            // Convierte los atributos de la tarea al modelo del backend.
            body: JSON.stringify(toBackend(task))
        });

        // Comprueba si el servidor respondió con un error HTTP.
        if (!response.ok) {
            // Genera una excepción cuando no se pudo crear la tarea.
            throw new Error("No fue posible crear la tarea");
        }

        // Convierte la respuesta JSON al modelo utilizado por el frontend.
        return toFrontend(await response.json());
    }

    // Actualiza parcialmente una tarea existente.
    async function patch(id, changes) {
        // Crea un objeto con los campos que realmente se desean modificar.
        const body = {};

        // Convierte el nombre solamente si fue enviado.
        if ("nombre" in changes) body.name = changes.nombre;

        // Convierte la descripción solamente si fue enviada.
        if ("descripcion" in changes) body.description = changes.descripcion;

        // Convierte el responsable solamente si fue enviado.
        if ("asignadoA" in changes) body.assignedTo = changes.asignadoA;

        // Convierte la fecha solamente si fue enviada.
        if ("fechaDeEntrega" in changes) body.dueDate = changes.fechaDeEntrega;

        // Convierte el estado solamente si fue enviado.
        if ("estado" in changes) {
            // Traduce el estado del frontend al estado del backend.
            body.status = changes.estado === "POR_HACER"
                ? "PENDIENTE"
                : changes.estado === "EN_PROCESO"
                    ? "EN_PROGRESO"
                    : "COMPLETADO";
        }

        // Envía la petición PATCH al identificador correspondiente.
        const response = await fetch(`${BASE_URL}/${id}`, {
            // Define el método HTTP para actualizar parcialmente.
            method: "PATCH",
            // Indica que el cuerpo de la petición contiene JSON.
            headers: { "Content-Type": "application/json" },
            // Envía exclusivamente los campos que se quieren modificar.
            body: JSON.stringify(body)
        });

        // Comprueba si el servidor respondió con un error HTTP.
        if (!response.ok) {
            // Genera una excepción cuando no se pudo actualizar la tarea.
            throw new Error("No fue posible actualizar la tarea");
        }

        // Convierte la respuesta JSON al modelo del frontend.
        return toFrontend(await response.json());
    }

    // Elimina una tarea utilizando su identificador.
    async function remove(id) {
        // Envía una petición DELETE a la ruta de la tarea.
        const response = await fetch(`${BASE_URL}/${id}`, {
            // Define el método HTTP para eliminar.
            method: "DELETE"
        });

        // Comprueba si el servidor respondió con un error HTTP.
        if (!response.ok) {
            // Genera una excepción cuando no se pudo eliminar la tarea.
            throw new Error("No fue posible eliminar la tarea");
        }

        // Devuelve true porque el backend confirmó la eliminación.
        return true;
    }

    return {
        getAll,
        create,
        patch,
        remove,
        toFrontend,
        toBackend
    };
})();
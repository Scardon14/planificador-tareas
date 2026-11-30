(() => {
    // Obtiene las utilidades para trabajar con el DOM.
    const { $ } = AlDia.Dom;

    // Obtiene la configuración de los estados.
    const { STATES } = AlDia.Config;

    // Crea el administrador de tareas.
    const manager = new AlDia.TaskManager();

    // Identifica el estado final del tablero.
    const finalState = STATES[STATES.length - 1];

    // Obtiene el nombre visible de un estado.
    const stateLabel = id => STATES.find(state => state.id === id)?.label ?? id;

    // Redibuja el tablero con las tareas actuales.
    const render = () => AlDia.Board.render(manager);

    // Celebra cuando una tarea llega al estado completado.
    function celebrate(task) {
        // Ejecuta el efecto de confeti sobre la tarjeta.
        AlDia.Confetti.celebrate(AlDia.Board.getCard(task.id));

        // Muestra una notificación de felicitación.
        AlDia.Notifications.toast({
            title: "¡Felicitaciones! 🎉",
            message: `Completaste «${task.nombre}». ¡Sigue así!`,
            icon: "bi-trophy-fill",
            variant: "celebrate",
            delay: 5000
        });
    }

    // Cambia el estado de una tarea y espera la respuesta del backend.
    async function changeState(id, newState, beforeId = null) {
        // Busca la tarea antes de modificarla.
        const task = manager.find(id);

        // Detiene la operación si no existe.
        if (!task) return;

        // Conserva el estado anterior para detectar cambios.
        const previous = task.estado;

        try {
            // Solicita al Service actualizar la tarea mediante PATCH.
            const moved = await manager.move(id, newState, beforeId);

            // Redibuja el tablero con los datos actualizados.
            render();

            // Informa si la tarea no pudo moverse.
            if (!moved) {
                return AlDia.Notifications.toast({
                    title: "Tarea bloqueada",
                    message: "Las tareas completadas no se pueden reabrir ni mover.",
                    icon: "bi-lock-fill",
                    variant: "danger"
                });
            }

            // Anima la tarjeta que acaba de moverse.
            AlDia.Board.highlight(id);

            // No muestra una notificación si solamente cambió su posición.
            if (previous === newState) return;

            // Celebra si la tarea llegó al estado final.
            if (newState === finalState.id) {
                celebrate(task);
            } else {
                // Informa el nuevo estado de la tarea.
                AlDia.Notifications.toast({
                    title: "Tarea movida",
                    message: `«${task.nombre}» ahora está en ${stateLabel(newState)}.`,
                    icon: "bi-arrow-left-right"
                });
            }

        } catch (error) {
            // Muestra el error si el backend no pudo actualizar la tarea.
            console.error("Error al mover la tarea:", error);

            // Vuelve a dibujar el tablero con los datos anteriores.
            render();

            // Informa que no se pudo guardar el movimiento.
            AlDia.Notifications.toast({
                title: "Error al mover",
                message: "No fue posible actualizar la tarea en el servidor.",
                icon: "bi-exclamation-triangle",
                variant: "danger"
            });
        }
    }

    // Solicita confirmación antes de eliminar una tarea.
    function requestDelete(id) {
        // Busca la tarea seleccionada.
        const task = manager.find(id);

        // Detiene la operación si no existe.
        if (!task) return;

        // Abre el cuadro de confirmación.
        AlDia.Notifications.confirmDelete(task.nombre, async () => {
            try {
                // Espera a que el backend elimine la tarea.
                await manager.remove(id);

                // Actualiza el tablero después de eliminarla.
                render();

                // Informa que la eliminación fue exitosa.
                AlDia.Notifications.toast({
                    title: "Tarea eliminada",
                    message: `«${task.nombre}» fue eliminada.`,
                    icon: "bi-trash3-fill",
                    variant: "danger"
                });

            } catch (error) {
                // Registra el error de eliminación.
                console.error("Error al eliminar la tarea:", error);

                // Informa que no se pudo eliminar.
                AlDia.Notifications.toast({
                    title: "Error al eliminar",
                    message: "No fue posible eliminar la tarea.",
                    icon: "bi-exclamation-triangle",
                    variant: "danger"
                });
            }
        });
    }

    // Crea una tarea utilizando los datos del formulario.
    async function createTask(data) {
        try {
            // Espera a que el backend cree la tarea.
            const task = await manager.add(data);

            // Actualiza el tablero con la tarea creada.
            render();

            // Resalta la tarjeta nueva.
            AlDia.Board.highlight(task.id);

            // Informa que la tarea fue creada.
            AlDia.Notifications.toast({
                title: "Tarea creada",
                message: `«${task.nombre}» se agregó a ${stateLabel(task.estado)}.`,
                icon: "bi-check2-circle",
                variant: "success"
            });

            // Devuelve la tarea creada.
            return task;

        } catch (error) {
            // Registra el error de creación.
            console.error("Error al crear la tarea:", error);

            // Informa que no se pudo crear.
            AlDia.Notifications.toast({
                title: "Error al crear",
                message: "No fue posible guardar la tarea en el servidor.",
                icon: "bi-exclamation-triangle",
                variant: "danger"
            });

            // Propaga el error para que el formulario pueda gestionarlo.
            throw error;
        }
    }

    // Obtiene el ID de la tarjeta que contiene un botón.
    const cardId = element => element.closest(".task-card").dataset.id;

    // Define las acciones disponibles en el tablero.
    const boardActions = {
        // Abre el formulario con el estado de la columna seleccionada.
        add: button => AlDia.TaskForm.open(button.dataset.state),

        // Cambia el estado de la tarjeta seleccionada.
        move: button => changeState(cardId(button), button.dataset.target),

        // Solicita la eliminación de la tarjeta.
        delete: button => requestDelete(cardId(button))
    };

    // Inicializa la apariencia de la aplicación.
    AlDia.Theme.bindControls();

    // Construye las columnas del tablero.
    AlDia.Board.build();

    // Activa los eventos del formulario.
    AlDia.TaskForm.init(createTask);

    // Activa el sistema de arrastrar y soltar.
    AlDia.DragDrop.init($("#board"), changeState, render);

    // Escucha los clics realizados dentro del tablero.
    $("#board").addEventListener("click", event => {
        // Identifica el botón que fue presionado.
        const button = event.target.closest("[data-action]");

        // Ejecuta la acción correspondiente si existe.
        if (button) boardActions[button.dataset.action]?.(button);
    });

    // Abre el formulario desde el botón principal.
    $("#btn-nueva-tarea").addEventListener("click", () => AlDia.TaskForm.open());

    // Carga las tareas desde MySQL al iniciar la aplicación.
    async function initialize() {
        try {
            // Espera a que el backend devuelva todas las tareas.
            await manager.load();

            // Dibuja el tablero con los datos recibidos.
            render();

        } catch (error) {
            // Registra el error de carga.
            console.error("Error al iniciar Al día:", error);

            // Informa que no se pudieron cargar las tareas.
            AlDia.Notifications.toast({
                title: "Error de conexión",
                message: "No fue posible cargar las tareas. Verifica que el backend esté ejecutándose.",
                icon: "bi-exclamation-triangle",
                variant: "danger"
            });
        }
    }

    // Ejecuta la carga inicial de tareas.
    initialize();
})();

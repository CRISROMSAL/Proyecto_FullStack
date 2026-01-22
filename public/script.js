// Referencias a elementos del DOM
const taskForm = document.getElementById('task-form');
const tasksList = document.getElementById('tasks-list');

// 1. Función para obtener y pintar las tareas (RA1.e)
async function fetchTasks() {
    try {
        const response = await fetch('/api/tasks');
        const tasks = await response.json();
        
        // Limpiamos la lista antes de pintar
        tasksList.innerHTML = '';

        tasks.forEach(task => {
            const taskCard = document.createElement('div');
            taskCard.className = 'task-card';
            taskCard.innerHTML = `
                <div>
                    <strong>${task.titulo}</strong> - <small>${task.tecnologia}</small>
                    <p>${task.descripcion || ''}</p>
                </div>
                <button onclick="deleteTask('${task._id}')" style="background: #ef4444;">Borrar</button>
            `;
            tasksList.appendChild(taskCard);
        });
    } catch (err) {
        console.error('Error al cargar tareas:', err);
    }
}

// 2. Función para guardar una nueva tarea (POST)
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Evita que la página se recargue

    const newTask = {
        titulo: document.getElementById('titulo').value,
        descripcion: document.getElementById('descripcion').value,
        tecnologia: document.getElementById('tecnologia').value,
        estado: 'pending'
    };

    try {
        const response = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTask)
        });

        if (response.ok) {
            taskForm.reset(); // Limpia el formulario
            fetchTasks();    // Actualiza la lista automáticamente
        }
    } catch (err) {
        console.error('Error al guardar:', err);
    }
});

// 3. Función para eliminar una tarea (DELETE)
async function deleteTask(id) {
    if (!confirm('¿Estás seguro de eliminar esta tarea?')) return;

    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchTasks(); // Refresca la interfaz
        }
    } catch (err) {
        console.error('Error al eliminar:', err);
    }
}

// Cargar tareas al iniciar la página
fetchTasks();
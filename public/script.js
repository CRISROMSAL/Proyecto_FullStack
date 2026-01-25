const taskForm = document.getElementById('task-form');
const tasksList = document.getElementById('tasks-list');
const backlogList = document.getElementById('backlog-list');

/**
 * 1. Inicialización
 * Carga los datos iniciales al arrancar la aplicación
 */
document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
    fetchBacklog();
});

/**
 * 2. Visualización de Tareas Activas 
 * Usa fetch() con async/await y manipulación dinámica del DOM
 */
async function fetchTasks() {
    try {
        const res = await fetch('/api/tasks');
        const tasks = await res.json();
        
        tasksList.innerHTML = ''; // Limpieza del contenedor
        
        tasks.forEach(task => {
            const taskCard = document.createElement('div');
            // Aplicación de clases dinámicas para feedback visual (RA1.c)
            taskCard.className = `task-card ${task.completada ? 'task-done' : ''}`;
            
            taskCard.innerHTML = `
                <div class="task-info">
                    <h3>${task.titulo}</h3>
                    <p>${task.descripcion}</p>
                    <small>Tecnología: <strong>${task.tecnologia}</strong></small>
                    <div class="actions">
                        <label title="Cambiar estado de la tarea">
                            <input type="checkbox" ${task.completada ? 'checked' : ''} 
                                   onclick="toggleStatus('${task._id}')"> 
                            Completada
                        </label>
                        <button class="btn-archive" onclick="moveToBacklog('${task._id}')">
                            Archivar en Backlog
                        </button>
                    </div>
                </div>
            `;
            tasksList.appendChild(taskCard);
        });
    } catch (err) {
        console.error('Error al cargar tareas:', err);
    }
}

/**
 * 3. Crear Nueva Tarea 
 * Gestión de evento submit y feedback visual en el botón
 */
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btnSubmit = taskForm.querySelector('button');
    const originalText = btnSubmit.innerText;

    const newTask = {
        titulo: document.getElementById('titulo').value,
        descripcion: document.getElementById('descripcion').value,
        tecnologia: document.getElementById('tecnologia').value
    };

    try {
        const res = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTask)
        });

        if (res.ok) {
            taskForm.reset();
            // Feedback visual de éxito 
            btnSubmit.innerText = "¡Guardado! ";
            btnSubmit.style.background = "var(--success)";
            
            fetchTasks(); 

            setTimeout(() => {
                btnSubmit.innerText = originalText;
                btnSubmit.style.background = ""; // Vuelve al color original del CSS
            }, 2000);
        }
    } catch (err) {
        console.error('Error al guardar:', err);
        btnSubmit.innerText = "Error ";
        btnSubmit.style.background = "var(--danger)";
    }
});

/**
 * 4. Alternar Estado (Booleano / PUT)
 */
async function toggleStatus(id) {
    try {
        const res = await fetch(`/api/tasks/status/${id}`, { method: 'PUT' });
        if (res.ok) fetchTasks(); 
    } catch (err) {
        console.error('Error al cambiar estado:', err);
    }
}

/**
 * 5. Mover al Histórico 
 * Actualiza el histórico
 */
async function moveToBacklog(id) {
    try {
        const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
        if (res.ok) {
            fetchTasks();   
            fetchBacklog(); 
        }
    } catch (err) {
        console.error('Error al archivar la tarea:', err);
    }
}

/**
 * 6. Cargar Histórico 
 */
async function fetchBacklog() {
    try {
        const res = await fetch('/api/backlog');
        const history = await res.json();
        
        if (backlogList) {
            backlogList.innerHTML = '';
            history.forEach(task => {
                const item = document.createElement('div');
                item.className = 'backlog-item';
                item.innerHTML = `
                    <span><strike>${task.titulo}</strike> - <small>${task.tecnologia}</small></span>
                    <span class="badge">Archivada</span>
                `;
                backlogList.appendChild(item);
            });
        }
    } catch (err) {
        console.error('Error al cargar histórico:', err);
    }
}
const taskForm = document.getElementById('task-form');
const tasksList = document.getElementById('tasks-list');
const backlogList = document.getElementById('backlog-list');

// 1. Cargar tareas y histórico al iniciar
document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
    fetchBacklog();
});

// 2. Función para obtener y visualizar tareas activas (Punto 1)
async function fetchTasks() {
    try {
        const res = await fetch('/api/tasks');
        const tasks = await res.json();
        
        tasksList.innerHTML = ''; // Limpiar lista activa antes de pintar
        
        tasks.forEach(task => {
            const taskCard = document.createElement('div');
            // Si la tarea está completada (true), añade la clase CSS 'task-done'
            taskCard.className = `task-card ${task.completada ? 'task-done' : ''}`;
            
            taskCard.innerHTML = `
                <div class="task-info">
                    <h3>${task.titulo} ${task.completada ? '✅' : '⏳'}</h3>
                    <p>${task.descripcion}</p>
                    <small>Tecnología: <strong>${task.tecnologia}</strong></small>
                    <div class="actions">
                        <label>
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

// 3. Crear nueva tarea (Punto 2 - POST)
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();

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
            fetchTasks(); // Actualización sin recargar la página
        }
    } catch (err) {
        console.error('Error al guardar:', err);
    }
});

// 4. Cambiar estado booleano (Completada/Pendiente - PUT)
async function toggleStatus(id) {
    try {
        await fetch(`/api/tasks/status/${id}`, { method: 'PUT' });
        fetchTasks(); // Actualización visual del estado
    } catch (err) {
        console.error('Error al cambiar estado:', err);
    }
}

// 5. Mover a Histórico / Backlog (Punto 3 - DELETE)
// Se usa el método DELETE para cumplir con los requisitos RA2.d
async function moveToBacklog(id) {
    try {
        const res = await fetch(`/api/tasks/${id}`, { 
            method: 'DELETE' 
        });

        if (res.ok) {
            fetchTasks();   // Desaparece de la lista activa
            fetchBacklog(); // Aparece en el histórico (Resultado documental)
        }
    } catch (err) {
        console.error('Error al archivar la tarea:', err);
    }
}

// 6. Visualizar el Histórico (Backlog)
async function fetchBacklog() {
    try {
        const res = await fetch('/api/backlog');
        const history = await res.json();
        
        if (backlogList) {
            backlogList.innerHTML = '';
            history.forEach(task => {
                backlogList.innerHTML += `
                    <div class="backlog-item">
                        <span><strike>${task.titulo}</strike> - <small>${task.tecnologia}</small></span>
                        <span class="badge">Archivada</span>
                    </div>
                `;
            });
        }
    } catch (err) {
        console.error('Error al cargar histórico:', err);
    }
}
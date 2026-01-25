require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Task = require('./models/Task');

const app = express();

// Middleware 
app.use(express.json());

// 2. CAMBIO IMPORTANTE: Configuración de la carpeta estática
// Usamos path.join para salir de la carpeta 'backend' (..) y entrar en 'frontend'
app.use(express.static(path.join(__dirname, '../frontend')));

// 1. Conexión a MongoDB Atlas 
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Conectado a MongoDB Atlas'))
    .catch(err => console.error('❌ Error de conexión:', err));

// --- RUTAS DE LA API ---

// GET: Visualizar tareas activas (que no están en el backlog)
app.get('/api/tasks', async (req, res) => {
    try {
        const tasks = await Task.find({ enBacklog: false });
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener tareas' });
    }
});

// POST: Crear nueva tarea (Estado booleano por defecto: false)
app.post('/api/tasks', async (req, res) => {
    try {
        const newTask = new Task(req.body); 
        await newTask.save();
        res.status(201).json(newTask);
    } catch (err) {
        res.status(400).json({ error: 'Error al crear la tarea' });
    }
});

// PUT: Cambiar estado Completada/Pendiente (Booleano)
app.put('/api/tasks/status/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ error: 'Tarea no encontrada' });
        
        task.completada = !task.completada; // Invierte el valor true/false
        await task.save();
        res.json(task);
    } catch (err) {
        res.status(500).json({ error: 'Error al actualizar estado' });
    }
});

// DELETE: Eliminar de la lista y guardar en histórico 
// Usamos el método DELETE para cumplir con el estándar solicitado
app.delete('/api/tasks/:id', async (req, res) => {
    try {
        // Marcamos la tarea como resultado documental (enBacklog: true)
        await Task.findByIdAndUpdate(req.params.id, { enBacklog: true });
        res.json({ message: 'Tarea eliminada de la lista activa y archivada' });
    } catch (err) {
        res.status(500).json({ error: 'Error al procesar el borrado' });
    }
});

// GET: Ver el histórico (Backlog) para el resultado documental
app.get('/api/backlog', async (req, res) => {
    try {
        const history = await Task.find({ enBacklog: true });
        res.json(history);
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener el histórico' });
    }
});

// Arrancar servidor 
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor escuchando en http://localhost:${PORT}`);
});
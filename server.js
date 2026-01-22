require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Task = require('./models/Task'); // Importamos el modelo que creaste

const app = express();

// Middleware para entender JSON (Importante para RA2.b)
app.use(express.json());
// Servir archivos estáticos (para cuando hagamos el Frontend)
app.use(express.static('public'));

// 1. Conexión a MongoDB Atlas (RA3.c)
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Conectado a MongoDB Atlas'))
    .catch(err => console.error('❌ Error de conexión:', err));

// --- RUTAS DE LA API (RA2.b, RA2.d) ---

// GET /api/tasks - Obtener todas las tareas
app.get('/api/tasks', async (req, res) => {
    try {
        const tasks = await Task.find();
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener tareas' });
    }
});

// POST /api/tasks - Crear una nueva tarea
app.post('/api/tasks', async (req, res) => {
    try {
        const newTask = new Task(req.body);
        await newTask.save();
        res.status(201).json(newTask);
    } catch (err) {
        res.status(400).json({ error: 'Error al crear la tarea' });
    }
});

// DELETE /api/tasks/:id - Eliminar una tarea
app.delete('/api/tasks/:id', async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.json({ message: 'Tarea eliminada' });
    } catch (err) {
        res.status(500).json({ error: 'Error al eliminar' });
    }
});

// Arrancar servidor (RA2.a)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor escuchando en http://localhost:${PORT}`);
});
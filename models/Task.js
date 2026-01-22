const mongoose = require('mongoose');

// Definición del esquema de la tarea (RA3.a)
const taskSchema = new mongoose.Schema({
    titulo: { 
        type: String, 
        required: true 
    },
    descripcion: { 
        type: String 
    },
    tecnologia: { 
        type: String, 
        required: true 
    },
    // REQUISITO: Estado como Booleano (true = Completada / false = Pendiente)
    completada: { 
        type: Boolean, 
        default: false 
    },
    // REQUISITO: Punto 3 - Control para el histórico (Backlog)
    // Cuando es true, la tarea se considera "resultado documental" y desaparece de la lista activa
    enBacklog: { 
        type: Boolean, 
        default: false 
    },
    fechaCreacion: { 
        type: Date, 
        default: Date.now 
    }
});

// Exportamos el modelo (RA3.b)
module.exports = mongoose.model('Task', taskSchema);
const express = require('express');
const mongoose = require('mongoose')
const cors = require('cors');
require('dotenv').config();


const app = express();
const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI;

//configuracion de cors
const allowedOrigins = [
    "http://localhost:5173",
    
];

app.use(cors({
    orirgin: function (origin, callback){
        if (!origin || allowedOrigins.includes(origin)) {

        }else {
            callback (new Error("CORS esta bloqueado: dominio no permitido ->" + origin));
        }

    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true

}))

app.use(express.json());

//conexion a MONGODB
mongoose.connect(MONGODB_URI)
.then(() => console.log("Conectado a MongoDB Atlas"))
.catch((err => {
    console.error("Error de conexion a MongoDB:", err.message);
    process.exit(1); 
}))

//modelo
const Tarea = require('./modles/Tareas');

//helth check
app.get('/', (req, res) => {
    res.send('API de Tareas funcionando correctamente');
});

//CRUD de Tareas

//crear tareas
app.post('/tareas', async(req, res) => {
    try{
        const nuevaTarea = new Tarea(req.body);
        const tareaGuardada = await nuevaTarea.save();
        res.status(201).json(tareaGuardada);
    }catch (error) {
        res.status(400).json({message: error.message});
    }
});

//obtener todas las tareas

app.get('/tareas', async (req, res) => {
    try {
        const tareas = await Tarea.find().sort({createdAt: -1});
        res.json(tareas);
    }catch (error) {
        res.status(500).json({message: error.message});
    }
});

//actualizar tareas
app.put('/tareas/:id', async (req, res) => {
    try {
        const tareaActualizada = await Tarea.findByIdAndUpdate(
            req.params.id,
            req.body,
            {new: true, runValidators: true}
        );

        if (!tareaActualizada) {
            return res.status(404).json({message: 'Tarea no encontrada'});
        }
        res.json(tareaActualizada);
    }catch (error) {
        res.sendStatus(400).json({message: error.message});     
    }
});
 
//elimar tareas

app.delete('/tareas/:id', async (req, res) => {
    try {
        const tareaEliminada = await Tarea.findByIdAndDelete(req.params.id);

        if (!tareaEliminada) {
            return res.status(404).json({message:'Tarea no encontrada'});
        }
        res.status(200).json({message: 'Tarea eliminada correctamente'});
    }catch (error){
        res.status(500).json({message: error.message});
    }
    });

    //iniciar el servidor 
    app.listen(PORT, () => {PORT, () => {
        console.log('Servidor backend corriendo en http://localhost:${PORT}');
    }});


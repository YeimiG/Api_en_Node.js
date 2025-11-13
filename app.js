// app.js

const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database'); // Importa la conexión a la DB
const userRoutes = require('./routes/user.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors()); // Permite peticiones de Unreal Engine (u otros orígenes)
app.use(express.json()); // Necesario para leer el cuerpo de peticiones POST/PUT en JSON

// ------------------------------------------
// Definición de Rutas
// ------------------------------------------
// Usamos el prefijo /api/User para coincidir con tu [Route("api/[controller]")]
app.use('/api/User', userRoutes); 

// ------------------------------------------
// Arranque del Servidor
// ------------------------------------------
// Sincronizar modelos con la DB y luego iniciar Express
sequelize.sync({ alter: true }) // { alter: true } intenta hacer cambios en la tabla sin perder datos
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Servidor Node.js escuchando en el puerto ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Error al iniciar la API y sincronizar la DB:', err);
  });
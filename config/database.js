// config/database.js

require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false, // Puedes cambiar a console.log para ver las consultas SQL
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a PostgreSQL establecida con éxito (vía Sequelize).');
  } catch (error) {
    console.error('❌ Error al conectar a PostgreSQL. ¿Están encendidos el servidor y la DB?');
    // Si la DB no está lista, la API no debe iniciar.
    process.exit(1); 
  }
}

connectDB();

module.exports = sequelize;
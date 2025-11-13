// models/Usuario.js

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Usuario = sequelize.define('Usuario', {
  IdUsuario: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'IdUsuario' // Campo en la base de datos
  },
  NombreUsuario: {
    type: DataTypes.STRING(100),
    allowNull: true // Asumo que es el campo usado para el Login
  },
  Correo: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  Contrasena: {
    type: DataTypes.STRING(60), // BCrypt genera un hash de 60 caracteres
    allowNull: false
  },
  IdPermiso: {
    type: DataTypes.INTEGER,
    defaultValue: 1 // Permiso por defecto
  },
  CreadoEn: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  UltimoInicio: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'Usuarios', // Nombre exacto de tu tabla en PostgreSQL
  timestamps: false     // No crea las columnas automáticas createdAt/updatedAt
});

module.exports = Usuario;
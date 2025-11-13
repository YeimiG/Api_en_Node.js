// routes/user.routes.js

const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');

// GET: /api/User/Lista
router.get('/Lista', userController.getAllUsers);

// POST: /api/User/Login
router.post('/Login', userController.login);

// POST: /api/User/Nuevo (Registrar)
router.post('/Nuevo', userController.register);

// PUT: /api/User/Editar
router.put('/Editar', userController.updateUser);

// DELETE: /api/User/Eliminar/{id}
// Nota: req.params se usa para IDs en la URL
router.delete('/Eliminar/:id', userController.deleteUser); 


module.exports = router;
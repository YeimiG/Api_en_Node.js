

const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs'); // Equivalente a BCrypt.Net

// ------------------------------------------
// GET: /api/User/Lista
// ------------------------------------------
exports.getAllUsers = async (req, res) => {
  try {
    const users = await Usuario.findAll({
      // Replicamos el 'SELECT' de C# para no enviar la contraseña
      attributes: ['IdUsuario', 'NombreUsuario', 'Correo', 'IdPermiso', 'CreadoEn']
    });

    if (users.length === 0) {
      return res.status(204).json({
        codigo: 204,
        mensaje: "No se encontraron usuarios registrados.",
        datos: []
      });
    }

    return res.status(200).json({
      codigo: 200,
      mensaje: "Lista de usuarios obtenida correctamente.",
      datos: users
    });
  } catch (error) {
    console.error('Error en getAllUsers:', error);
    return res.status(500).json({
      codigo: 500,
      mensaje: "Error interno del servidor.",
      detalle: error.message
    });
  }
};

// ------------------------------------------
// POST: /api/User/Login
// ------------------------------------------
exports.login = async (req, res) => {
  // Nota: Usamos desestructuración para que coincida con el DTO (credenciales)
  const { Usuario: nombreUsuario, Clave } = req.body; 

  if (!nombreUsuario || !Clave) {
    return res.status(400).json({
      codigo: 400,
      mensaje: "Datos de inicio de sesión incompletos. Asegúrate de ingresar el usuario y la contraseña."
    });
  }

  try {
    // 1. Buscar usuario
    const user = await Usuario.findOne({ where: { NombreUsuario: nombreUsuario } });

    if (!user) {
      return res.status(401).json({
        codigo: 401,
        mensaje: "Credenciales incorrectas. Verifica tu usuario o contraseña."
      });
    }

    // 2. Verificar la contraseña hasheada (BCrypt.Verify)
    const isPasswordValid = await bcrypt.compare(Clave, user.Contrasena);

    if (!isPasswordValid) {
      return res.status(401).json({
        codigo: 401,
        mensaje: "Credenciales incorrectas. Verifica tu usuario o contraseña."
      });
    }

    // 3. Actualizar UltimoInicio
    user.UltimoInicio = new Date();
    await user.save(); // Guarda el modelo modificado (equivalente a SaveChangesAsync)

    return res.status(200).json({
      codigo: 200,
      mensaje: "Inicio de sesión exitoso.",
      userId: user.IdUsuario,
      usuario: user.NombreUsuario,
      idPermiso: user.IdPermiso
    });

  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({
      codigo: 500,
      mensaje: "Error interno del servidor durante el inicio de sesión.",
      detalle: error.message
    });
  }
};

// ------------------------------------------
// POST: /api/User/Nuevo (Registrar)
// ------------------------------------------
exports.register = async (req, res) => {
  const { Username: NombreUsuario, Email: Correo, Password: Clave } = req.body; 

  if (!Correo || !Clave) {
    return res.status(400).json({
      codigo: 400,
      mensaje: "Datos de registro incompletos. Asegúrate de ingresar el correo y la contraseña."
    });
  }

  try {
    // 1. Verificar si el correo ya existe
    const existingUser = await Usuario.findOne({ where: { Correo: Correo } });

    if (existingUser) {
      return res.status(409).json({
        codigo: 409,
        mensaje: "El correo ingresado ya se encuentra registrado."
      });
    }

    // 2. Hash de la contraseña (BCrypt.HashPassword)
    const hashedPassword = await bcrypt.hash(Clave, 10); // 10 es el saltRounds, estándar

    // 3. Crear el nuevo usuario
    const nuevoUsuario = await Usuario.create({
      NombreUsuario,
      Correo,
      Contrasena: hashedPassword,
      CreadoEn: new Date()
    });

    return res.status(201).json({
      codigo: 201,
      mensaje: "Usuario registrado exitosamente.",
      userId: nuevoUsuario.IdUsuario
    });

  } catch (error) {
    console.error('Error en register:', error);
    return res.status(500).json({
      codigo: 500,
      mensaje: "Error al guardar el registro en la base de datos.",
      detalle: error.message
    });
  }
};


// ------------------------------------------
// PUT: /api/User/Editar
// ------------------------------------------
exports.updateUser = async (req, res) => {
  const { IdUsuario, NombreUsuario, Correo, Contrasena, IdPermiso, UltimoInicio } = req.body;
  
  if (!IdUsuario) {
    return res.status(400).json({ mensaje: "ID de usuario inválido para actualizar." });
  }

  try {
    let existingUser = await Usuario.findByPk(IdUsuario);

    if (!existingUser) {
      return res.status(404).json({ mensaje: "Usuario no encontrado." });
    }

    // Aplicar las actualizaciones
    existingUser.NombreUsuario = NombreUsuario || existingUser.NombreUsuario;
    existingUser.Correo = Correo || existingUser.Correo;
    existingUser.IdPermiso = IdPermiso || existingUser.IdPermiso;
    
    // Solo actualiza la contraseña si se proporciona una nueva (y no es ya un hash)
    if (Contrasena && Contrasena.length < 60) {
      existingUser.Contrasena = await bcrypt.hash(Contrasena, 10);
    }
    
    // Esto es opcional, pero replicamos la asignación de C#
    existingUser.UltimoInicio = UltimoInicio || existingUser.UltimoInicio; 

    await existingUser.save(); // Guarda los cambios

    return res.status(200).json({ mensaje: "Usuario actualizado correctamente." });

  } catch (error) {
    console.error('Error en updateUser:', error);
    return res.status(500).json({ 
      mensaje: "Error interno del servidor.", 
      detalle: error.message 
    });
  }
};

// ------------------------------------------
// DELETE: /api/User/Eliminar/{id}
// ------------------------------------------
exports.deleteUser = async (req, res) => {
  const { id } = req.params; // Capturamos el ID de la URL

  try {
    const user = await Usuario.findByPk(id);

    if (!user) {
      return res.status(404).json({ mensaje: "Usuario no encontrado." });
    }

    await user.destroy(); // Elimina el usuario

    return res.status(200).json({ mensaje: "Usuario eliminado correctamente." });

  } catch (error) {
    console.error('Error en deleteUser:', error);
    return res.status(500).json({ 
      mensaje: "Error interno del servidor.", 
      detalle: error.message 
    });
  }
};
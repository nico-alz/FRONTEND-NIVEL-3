// services/auth.js
// HU05 - Registro de Usuario
// HU06 - Inicio de Sesión
import { Storage } from './storage';
import { Utils } from './utils';

export const AuthService = {
  /**
   * HU06 - Inicia sesión validando documento
   * El criterio de aceptación pide validar por documento.
   * Soportamos también email/password para compatibilidad con el primer entregable.
   */
  login(emailOrDoc, password) {
    const usuarios = Storage.get('usuarios') || [];
    const usuario = usuarios.find(
      (u) =>
        (u.email === emailOrDoc || u.documento === emailOrDoc) &&
        u.password === password
    );

    if (usuario) {
      const session = {
        active: true,
        usuarioActivoId: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        documento: usuario.documento || '',
        tipoDocumento: usuario.tipoDocumento || '',
        avatar: usuario.avatar || null,
        themeColor: usuario.themeColor || null,
        fechaLogin: new Date().toISOString(),
      };
      Storage.save('session', session);
      return { success: true };
    }
    return { success: false, message: 'Credenciales incorrectas. Verifica tu correo/documento y contraseña.' };
  },

  /**
   * HU05 - Registro: captura nombres, tipoDocumento, documento, edad
   */
  register({ nombres, tipoDocumento, documento, edad, email, password }) {
    const usuarios = Storage.get('usuarios') || [];

    if (usuarios.some((u) => u.documento === documento)) {
      return { success: false, message: 'Ya existe un usuario con ese número de documento.' };
    }
    if (usuarios.some((u) => u.email === email)) {
      return { success: false, message: 'El correo ya está registrado.' };
    }

    const nuevoUsuario = {
      id: Utils.generateId(),
      nombres,
      nombre: nombres, // alias para compatibilidad
      tipoDocumento,
      documento,
      edad: Number(edad),
      email,
      password,
    };

    usuarios.push(nuevoUsuario);
    Storage.save('usuarios', usuarios);
    return { success: true };
  },

  checkSession() {
    const session = Storage.get('session');
    return session && session.active ? session : { active: false };
  },

  logout() {
    Storage.remove('session');
  },

  getCurrentUserId() {
    const session = this.checkSession();
    return session.active ? session.usuarioActivoId : null;
  },

  updateSession(updates) {
    const current = this.checkSession();
    if (!current.active) return;
    Storage.save('session', { ...current, ...updates });
  },
};

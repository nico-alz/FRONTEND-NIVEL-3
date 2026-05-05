// services/catalogos.js
import { Storage } from './storage';
import { Utils } from './utils';
import { AuthService } from './auth';

const KEYS = ['categorias', 'comercios', 'mediosPago'];

export const CatalogosService = {
  getItems(tipo) {
    if (!KEYS.includes(tipo)) return [];
    const userId = AuthService.getCurrentUserId();
    if (!userId) return [];
    return (Storage.get(tipo) || []).filter((i) => i.usuarioId === userId);
  },

  addItem(tipo, nombre, icono = '📌') {
    if (!KEYS.includes(tipo)) return { success: false };
    const userId = AuthService.getCurrentUserId();
    if (!userId) return { success: false };
    if (!nombre || nombre.trim().length < 2)
      return { success: false, message: 'El nombre debe tener al menos 2 caracteres.' };

    const items = Storage.get(tipo) || [];
    const dup = items.some(
      (i) => i.usuarioId === userId && i.nombre.toLowerCase() === nombre.trim().toLowerCase()
    );
    if (dup) return { success: false, message: `Ya existe "${nombre}".` };

    items.push({ id: Utils.generateId(), usuarioId: userId, nombre: nombre.trim(), icono });
    Storage.save(tipo, items);
    return { success: true };
  },

  updateItem(tipo, id, nombre, icono) {
    if (!KEYS.includes(tipo)) return { success: false };
    const userId = AuthService.getCurrentUserId();
    const items = Storage.get(tipo) || [];
    const idx = items.findIndex((i) => i.id === id && i.usuarioId === userId);
    if (idx === -1) return { success: false, message: 'No encontrado.' };
    items[idx].nombre = nombre.trim();
    items[idx].icono = icono || items[idx].icono;
    Storage.save(tipo, items);
    return { success: true };
  },

  deleteItem(tipo, id) {
    if (!KEYS.includes(tipo)) return { success: false };
    const userId = AuthService.getCurrentUserId();
    let items = Storage.get(tipo) || [];
    items = items.filter((i) => !(i.id === id && i.usuarioId === userId));
    Storage.save(tipo, items);
    return { success: true };
  },

  getNombreById(tipo, id) {
    const items = Storage.get(tipo) || [];
    return items.find((i) => i.id === id)?.nombre || 'Sin asignar';
  },

  getIconoById(tipo, id) {
    const items = Storage.get(tipo) || [];
    return items.find((i) => i.id === id)?.icono || '📌';
  },
};

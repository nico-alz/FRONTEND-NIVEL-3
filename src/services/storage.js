// services/storage.js
// Abstracción sobre localStorage para toda la app

export const Storage = {
  init(key, defaultValue) {
    if (localStorage.getItem(key) === null) {
      this.save(key, defaultValue);
    }
  },
  save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },
  get(key) {
    const data = localStorage.getItem(key);
    try {
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  remove(key) {
    localStorage.removeItem(key);
  },
};

// Inicializar colecciones al importar el módulo
Storage.init('usuarios', []);
Storage.init('gastos', []);
Storage.init('categorias', []);
Storage.init('comercios', []);
Storage.init('mediosPago', []);

// services/gastos.js
// HU08 - Visualización de Gastos (Props)
// HU09 - Registro de Gasto Hormiga
import { Storage } from './storage';
import { Utils } from './utils';
import { AuthService } from './auth';

export const GastosService = {
  /**
   * HU09 - Crea un nuevo gasto con formulario controlado (useState en componente)
   */
  createGasto({ descripcion, monto, fecha, categoriaId, comercioId, medioPagoId }) {
    const userId = AuthService.getCurrentUserId();
    if (!userId) return { success: false, message: 'Sin sesión activa.' };

    if (!descripcion || descripcion.trim().length < 3)
      return { success: false, message: 'La descripción debe tener al menos 3 caracteres.' };
    const montoNum = parseFloat(monto);
    if (isNaN(montoNum) || montoNum <= 0)
      return { success: false, message: 'El monto debe ser mayor a 0.' };
    if (!categoriaId) return { success: false, message: 'Selecciona una categoría.' };
    if (!comercioId) return { success: false, message: 'Selecciona un comercio.' };
    if (!medioPagoId) return { success: false, message: 'Selecciona un medio de pago.' };

    const nuevoGasto = {
      id: Utils.generateId(),
      usuarioId: userId,
      descripcion: descripcion.trim(),
      monto: montoNum,
      fecha: fecha || Utils.todayISO(),
      categoriaId,
      comercioId,
      medioPagoId,
    };

    const gastos = Storage.get('gastos') || [];
    gastos.push(nuevoGasto);
    Storage.save('gastos', gastos);
    return { success: true, gasto: nuevoGasto };
  },

  /**
   * HU08 - Obtiene gastos del usuario con filtros opcionales
   * Los datos se pasan mediante props a componentes de UI
   */
  getGastos(filtros = {}) {
    const userId = AuthService.getCurrentUserId();
    if (!userId) return [];

    let gastos = (Storage.get('gastos') || []).filter((g) => g.usuarioId === userId);

    if (filtros.fechaDesde) gastos = gastos.filter((g) => g.fecha >= filtros.fechaDesde);
    if (filtros.fechaHasta) gastos = gastos.filter((g) => g.fecha <= filtros.fechaHasta);
    if (filtros.categoriaId) gastos = gastos.filter((g) => g.categoriaId === filtros.categoriaId);

    return gastos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  },

  updateGasto(id, datos) {
    const userId = AuthService.getCurrentUserId();
    if (!userId) return { success: false };
    const gastos = Storage.get('gastos') || [];
    const idx = gastos.findIndex((g) => g.id === id && g.usuarioId === userId);
    if (idx === -1) return { success: false, message: 'Gasto no encontrado.' };
    gastos[idx] = { ...gastos[idx], ...datos, monto: parseFloat(datos.monto) };
    Storage.save('gastos', gastos);
    return { success: true };
  },

  deleteGasto(id) {
    const userId = AuthService.getCurrentUserId();
    if (!userId) return { success: false };
    let gastos = Storage.get('gastos') || [];
    gastos = gastos.filter((g) => !(g.id === id && g.usuarioId === userId));
    Storage.save('gastos', gastos);
    return { success: true };
  },

  calcularTotales(filtros = {}) {
    const gastos = this.getGastos(filtros);
    const total = gastos.reduce((s, g) => s + g.monto, 0);
    const cantidad = gastos.length;
    const promedio = cantidad > 0 ? total / cantidad : 0;
    const porCategoria = this._agrupar(gastos, 'categoriaId');
    const porComercio = this._agrupar(gastos, 'comercioId');
    return { total, cantidad, promedio, porCategoria, porComercio };
  },

  _agrupar(gastos, campo) {
    return gastos.reduce((acc, g) => {
      const k = g[campo];
      if (!acc[k]) acc[k] = { total: 0, cantidad: 0 };
      acc[k].total += g.monto;
      acc[k].cantidad += 1;
      return acc;
    }, {});
  },
};

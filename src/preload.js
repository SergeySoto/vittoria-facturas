const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('vittoria', {
  // Factura (existente)
  generarFactura: (datos) => ipcRenderer.invoke('generar-factura', datos),

  // Base de datos de clientes (nuevo)
  leerClientes:   ()        => ipcRenderer.invoke('leer-clientes'),
  guardarCliente: (cliente) => ipcRenderer.invoke('guardar-cliente', cliente),
});

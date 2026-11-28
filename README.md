# Ferreteria Agente Molina

Aplicación web estática de comercio para Ferreteria Agente Molina. Funciona directamente en el navegador y persiste datos de demostración en `localStorage`.

## Características

- 6 categorías populares: herramientas eléctricas, herramientas manuales, pinturas, construcción, electricidad y sanitarios.
- Catálogo con búsqueda y filtros.
- Carrito con agregar, modificar cantidades y eliminar productos.
- Usuarios registrados y compra como invitado.
- Identificadores únicos para usuario, carrito y venta.
- Registro de ventas con tabla consultable.
- Retiro en tienda o despacho a domicilio.
- Dirección chilena con región, comuna, calle y tipo de vivienda.
- Mapa Google Maps embebido.
- Sesión máxima de 10 minutos, aviso en los últimos 2 minutos y botón de renovación.

## Ejecutar

1. Instala las dependencias:
   ```powershell
   npm install
   ```
2. Inicia el servidor:
   ```powershell
   npm run dev
   ```
3. Abre `http://127.0.0.1:5173/`.
4. Compila para producción:
   ```powershell
   npm run build
   ```

## Datos de ejemplo

- RUT: `19.655.541-2`
- Nombre: `Anthonny`
- Apellido: `Gueli`
- Correo: `anthonnyjga@gmail.com`
- Región: `Región Metropolitana`
- Comuna: `Santiago`
- Calle: `Lord Cochrane`


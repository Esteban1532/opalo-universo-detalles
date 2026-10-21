import { NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.PG_HOST,
  port: parseInt(process.env.PG_PORT || '6543'),
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE,
});

// Editar un registro de venta
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { producto_nombre, cantidad, total } = await request.json();

    const client = await pool.connect();
    const resultado = await client.query(
      'UPDATE ventas SET producto_nombre = $1, cantidad = $2, total = $3 WHERE id = $4',
      [producto_nombre, Number(cantidad), Number(total), id]
    );
    client.release();

    if (resultado.rowCount === 0) {
      return NextResponse.json({ error: 'Venta no encontrada' }, { status: 404 });
    }
    return NextResponse.json({ mensaje: 'Venta actualizada' }, { status: 200 });
  } catch (error) {
    console.error('Error al actualizar venta:', error);
    return NextResponse.json({ error: 'Error al actualizar la venta' }, { status: 500 });
  }
}

// Eliminar un registro de venta y devolver sus unidades al inventario
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const ventaRes = await client.query(
      'SELECT producto_nombre, cantidad FROM ventas WHERE id = $1 FOR UPDATE',
      [id]
    );
    if (ventaRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Venta no encontrada' }, { status: 404 });
    }

    const venta = ventaRes.rows[0];
    const cantidad = Number(venta.cantidad) || 0;
    const nombreVenta = String(venta.producto_nombre || '').trim();
    // Las ventas de WhatsApp guardan el nombre como "Producto [Variante]"
    const nombreSinVariante = nombreVenta.replace(/\s*\[[^\]]*\]\s*$/, '').trim();

    // La tabla ventas no guarda el id del producto, así que se busca por nombre
    const productoRes = await client.query(
      `SELECT id FROM productos
       WHERE LOWER(TRIM(nombre)) = LOWER($1) OR LOWER(TRIM(nombre)) = LOWER($2)
       ORDER BY (LOWER(TRIM(nombre)) = LOWER($1)) DESC
       LIMIT 1`,
      [nombreVenta, nombreSinVariante]
    );

    let stockDevuelto = false;
    if ((productoRes.rowCount ?? 0) > 0 && cantidad > 0) {
      await client.query(
        'UPDATE productos SET stock = stock + $1 WHERE id = $2',
        [cantidad, productoRes.rows[0].id]
      );
      stockDevuelto = true;
    }

    await client.query('DELETE FROM ventas WHERE id = $1', [id]);
    await client.query('COMMIT');

    return NextResponse.json({ mensaje: 'Venta eliminada', stockDevuelto, cantidad }, { status: 200 });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Error al eliminar venta:', error);
    return NextResponse.json({ error: 'Error al eliminar la venta' }, { status: 500 });
  } finally {
    client.release();
  }
}

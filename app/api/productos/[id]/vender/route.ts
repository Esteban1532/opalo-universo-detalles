import { NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.PG_HOST,
  port: parseInt(process.env.PG_PORT || '6543'),
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE,
});

// Marca un producto como vendido directamente desde el inventario (venta manual):
// descuenta el stock y registra la venta en la tabla "ventas" en una sola transacción.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await pool.connect();

  try {
    const body = await request.json();
    const cantidad = Number(body.cantidad);

    if (!Number.isInteger(cantidad) || cantidad < 1) {
      return NextResponse.json({ error: 'La cantidad debe ser un número entero mayor que 0.' }, { status: 400 });
    }

    await client.query('BEGIN');

    // Bloquea la fila del producto para que dos ventas simultáneas no dejen el stock en negativo
    const resultado = await client.query(
      'SELECT id, nombre, precio, stock FROM productos WHERE id = $1 FOR UPDATE',
      [id]
    );

    if (resultado.rowCount === 0) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Producto no encontrado.' }, { status: 404 });
    }

    const producto = resultado.rows[0];
    const stockActual = Number(producto.stock);

    if (cantidad > stockActual) {
      await client.query('ROLLBACK');
      return NextResponse.json(
        { error: `Solo quedan ${stockActual} unidades de "${producto.nombre}".` },
        { status: 400 }
      );
    }

    const totalEnviado = Number(body.total);
    const total = Number.isFinite(totalEnviado) && totalEnviado >= 0
      ? totalEnviado
      : Number(producto.precio) * cantidad;

    await client.query(
      'UPDATE productos SET stock = stock - $1 WHERE id = $2',
      [cantidad, id]
    );

    await client.query(
      'INSERT INTO ventas (producto_nombre, cantidad, total, fecha) VALUES ($1, $2, $3, $4)',
      [producto.nombre, cantidad, total, new Date().toISOString()]
    );

    await client.query('COMMIT');

    return NextResponse.json(
      { exito: true, mensaje: 'Producto marcado como vendido', stockRestante: stockActual - cantidad },
      { status: 200 }
    );
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Error al marcar producto como vendido:', error);
    return NextResponse.json({ error: 'Error al registrar la venta' }, { status: 500 });
  } finally {
    client.release();
  }
}

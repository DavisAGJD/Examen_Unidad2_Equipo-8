const pool = require('../db');
const SalesReportBuilder = require('../builders/salesReport.builder');

function validateSaleBody(body) {
  const { customer_id, product_id, date, total } = body;
  if (!customer_id || !product_id || !date || !total) {
    return 'Campos requeridos: customer_id, product_id, date, total';
  }
  return null;
}

exports.createSale = async (req, res) => {
  const error = validateSaleBody(req.body);
  if (error) return res.status(400).json({ error });

  const { customer_id, product_id, date, total } = req.body;

  try {
    const [result] = await pool.query(
      'INSERT INTO sales (customer_id, product_id, date, total) VALUES (?, ?, ?, ?)',
      [customer_id, product_id, date, total]
    );
    res.status(201).json({
      id: result.insertId,
      customer_id,
      product_id,
      date,
      total
    });
  } catch (err) {
    console.error(err);

    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        error: 'El cliente o el producto no existe. Verifica customer_id y product_id.'
      });
    }

    res.status(500).json({ error: 'Error al crear la venta' });
  }
};

exports.getAllSales = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sales');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener ventas' });
  }
};

exports.getSaleById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM sales WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener la venta' });
  }
};

exports.updateSale = async (req, res) => {
  const { id } = req.params;
  const error = validateSaleBody(req.body);
  if (error) return res.status(400).json({ error });

  const { customer_id, product_id, date, total } = req.body;

  try {
    const [result] = await pool.query(
      'UPDATE sales SET customer_id = ?, product_id = ?, date = ?, total = ? WHERE id = ?',
      [customer_id, product_id, date, total, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }

    res.json({ id, customer_id, product_id, date, total });
  } catch (err) {
    console.error(err);

    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        error: 'El cliente o el producto no existe. Verifica customer_id y product_id.'
      });
    }

    res.status(500).json({ error: 'Error al actualizar la venta' });
  }
};

exports.deleteSale = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM sales WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }
    res.json({ message: 'Venta eliminada correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar la venta' });
  }
};

exports.getSalesByCustomer = async (req, res) => {
  const { customerId } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM sales WHERE customer_id = ?', [customerId]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener ventas por cliente' });
  }
};

exports.getSalesReport = async (req, res) => {
  const { customerId, startDate, endDate, minTotal } = req.query;

  try {
    const builder = new SalesReportBuilder();

    if (customerId) builder.byCustomer(customerId);
    if (startDate && endDate) builder.betweenDates(startDate, endDate);
    if (minTotal) builder.withMinTotal(minTotal);

    const report = await builder.build();
    res.json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al generar el reporte' });
  }
};

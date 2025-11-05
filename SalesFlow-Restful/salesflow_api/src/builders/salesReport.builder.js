const pool = require('../db');

class SalesReportBuilder {
  constructor() {
    this.filters = {};
  }

  byCustomer(customerId) {
    this.filters.customerId = customerId;
    return this;
  }

  betweenDates(startDate, endDate) {
    this.filters.startDate = startDate;
    this.filters.endDate = endDate;
    return this;
  }

  withMinTotal(minTotal) {
    this.filters.minTotal = parseFloat(minTotal);
    return this;
  }

  async build() {
    let query = `SELECT s.*, c.name AS customer_name, p.name AS product_name
                 FROM sales s
                 JOIN customers c ON s.customer_id = c.id
                 JOIN products p ON s.product_id = p.id
                 WHERE 1=1`;
    const params = [];

    if (this.filters.customerId) {
      query += ' AND s.customer_id = ?';
      params.push(this.filters.customerId);
    }

    if (this.filters.startDate && this.filters.endDate) {
      query += ' AND s.date BETWEEN ? AND ?';
      params.push(this.filters.startDate, this.filters.endDate);
    }

    if (this.filters.minTotal) {
      query += ' AND s.total >= ?';
      params.push(this.filters.minTotal);
    }

    const [rows] = await pool.query(query, params);

    const totalAmount = rows.reduce((acc, row) => acc + parseFloat(row.total), 0);

    // Estructura final del reporte (JSON)
    return {
      generatedAt: new Date().toISOString(),
      filters: this.filters,
      totalSales: rows.length,
      totalAmount,
      data: rows
    };
  }
}

module.exports = SalesReportBuilder;

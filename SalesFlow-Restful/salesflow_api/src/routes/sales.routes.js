const express = require('express');
const router = express.Router();
const salesController = require('../controllers/sales.controller');

router.post('/sales', salesController.createSale);

router.get('/sales', salesController.getAllSales);

router.get('/sales/:id', salesController.getSaleById);

router.put('/sales/:id', salesController.updateSale);

router.delete('/sales/:id', salesController.deleteSale);

router.get('/customers/:customerId/sales', salesController.getSalesByCustomer);

router.get('/reports/sales', salesController.getSalesReport);

module.exports = router;

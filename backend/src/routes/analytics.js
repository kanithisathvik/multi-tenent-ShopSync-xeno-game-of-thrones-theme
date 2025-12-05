// Analytics endpoints (no auth; tenant determined by URL param)
const express = require('express');
const { models, Sequelize } = require('../config/database');
const { Op } = require('sequelize');
const router = express.Router();
const { Order, Customer } = models;

// GET /api/analytics/summary/:tenantId
// Returns total revenue, orders count, avg order value, customers count (for provided tenant)
router.get('/summary/:tenantId', async (req, res, next) => {
  try {
    const tenantId = parseInt(req.params.tenantId, 10);
    const { startDate, endDate } = req.query;
    
    const where = { tenantId };
    if (startDate || endDate) {
      where.createdAtShopify = {};
      if (startDate) where.createdAtShopify[Op.gte] = new Date(startDate);
      if (endDate) where.createdAtShopify[Op.lte] = new Date(endDate);
    }

    const totalRevenueRow = await Order.findOne({
      attributes: [[Sequelize.fn('SUM', Sequelize.col('totalPrice')), 'revenue'], [Sequelize.fn('COUNT', Sequelize.col('id')), 'ordersCount']],
      where
    });
    
    // For customers, we might not filter by order date, but usually summary is for the period. 
    // However, customers are usually "total customers". Let's keep customers as total for now, or filter by created date if we had it.
    // The Customer model might have createdAt. Let's check Customer model.
    // For now, let's just filter orders for revenue/count.
    
    const customersCount = await Customer.count({ where: { tenantId } });
    const revenue = parseFloat(totalRevenueRow.get('revenue') || 0);
    const ordersCount = parseInt(totalRevenueRow.get('ordersCount') || 0, 10);
    const avgOrderValue = ordersCount ? revenue / ordersCount : 0;
    
    // Simulated traffic stats for demo
    const onlineStoreSessions = Math.floor(ordersCount * (15 + Math.random() * 10)); 
    const conversionRate = onlineStoreSessions ? ((ordersCount / onlineStoreSessions) * 100).toFixed(2) : 0;

    res.json({
      revenue: revenue.toFixed(2),
      ordersCount,
      avgOrderValue: avgOrderValue.toFixed(2),
      customersCount,
      onlineStoreSessions,
      conversionRate
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/analytics/traffic/:tenantId
// Returns simulated daily traffic data for the last 30 days or specified range
router.get('/traffic/:tenantId', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    let days = 30;
    let end = new Date();
    
    if (endDate) {
        end = new Date(endDate);
    }
    
    if (startDate && endDate) {
        const start = new Date(startDate);
        const diffTime = Math.abs(end - start);
        days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    }

    const data = [];
    
    for (let i = days; i >= 0; i--) {
      const d = new Date(end);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      // Simulate random traffic with a weekend dip pattern
      const dayOfWeek = d.getDay();
      let baseSessions = 200 + Math.random() * 100;
      if (dayOfWeek === 0 || dayOfWeek === 6) baseSessions *= 0.8; // Lower on weekends
      
      data.push({
        date: dateStr,
        sessions: Math.floor(baseSessions),
        visitors: Math.floor(baseSessions * 0.8)
      });
    }
    res.json(data);
  } catch (err) { next(err); }
});

// GET /api/analytics/orders-by-date/:tenantId?startDate=&endDate=
router.get('/orders-by-date/:tenantId', async (req, res, next) => {
  try {
    const tenantId = parseInt(req.params.tenantId, 10);
    const { startDate, endDate } = req.query;
    const where = { tenantId };
    if (startDate || endDate) {
      where.createdAtShopify = {};
      if (startDate) where.createdAtShopify[Op.gte] = new Date(startDate);
      if (endDate) where.createdAtShopify[Op.lte] = new Date(endDate);
    }
    const rows = await Order.findAll({
      attributes: [
        [Sequelize.fn('DATE', Sequelize.col('createdAtShopify')), 'date'],
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'orders'],
        [Sequelize.fn('SUM', Sequelize.col('totalPrice')), 'revenue']
      ],
      where,
      group: ['date'],
      order: [[Sequelize.literal('date'), 'ASC']]
    });
    const data = rows.map(r => ({
      date: r.get('date'),
      orders: parseInt(r.get('orders') || 0, 10),
      revenue: parseFloat(r.get('revenue') || 0)
    }));
    res.json(data);
  } catch (err) { next(err); }
});

// GET /api/analytics/top-customers/:tenantId
router.get('/top-customers/:tenantId', async (req, res, next) => {
  try {
    const tenantId = parseInt(req.params.tenantId, 10);
    // Aggregate by customerId -> sum(totalPrice)
    const rows = await Order.findAll({
      attributes: [
        'customerId',
        [Sequelize.fn('COUNT', Sequelize.col('Order.id')), 'ordersCount'],
        [Sequelize.fn('SUM', Sequelize.col('totalPrice')), 'totalSpent']
      ],
      where: { tenantId, customerId: { [Op.ne]: null } },
      group: ['customerId'],
      order: [[Sequelize.literal('totalSpent'), 'DESC']],
      limit: 5,
      include: [{ model: Customer, attributes: ['id', 'email', 'firstName', 'lastName'] }]
    });
    const result = rows.map(r => ({
      customerId: r.customerId,
      email: r.Customer ? r.Customer.email : null,
      name: r.Customer ? `${r.Customer.firstName || ''} ${r.Customer.lastName || ''}`.trim() : null,
      ordersCount: parseInt(r.get('ordersCount') || 0, 10),
      totalSpent: parseFloat(r.get('totalSpent') || 0)
    }));
    res.json(result);
  } catch (err) { next(err); }
});

// GET /api/analytics/products/:tenantId
router.get('/products/:tenantId', async (req, res, next) => {
  try {
    const tenantId = parseInt(req.params.tenantId, 10);
    // This is a simplified product performance metric. 
    // In a real app, we would join OrderItems, but here we'll just list products.
    // Since we don't have OrderItems table in this MVP, we can't easily aggregate sales per product 
    // unless we parse the 'raw' JSON in Order, which is slow in SQL.
    // For this demo, we will just return the products list.
    const { Product } = models;
    const products = await Product.findAll({
      where: { tenantId },
      limit: 10
    });
    res.json(products);
  } catch (err) { next(err); }
});

// GET /api/analytics/recent-orders/:tenantId
router.get('/recent-orders/:tenantId', async (req, res, next) => {
  try {
    const tenantId = parseInt(req.params.tenantId, 10);
    const orders = await Order.findAll({
      where: { tenantId },
      order: [['createdAtShopify', 'DESC']],
      limit: 10,
      include: [{ model: Customer, attributes: ['email', 'firstName', 'lastName'] }]
    });
    const result = orders.map(o => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customer: o.Customer ? `${o.Customer.firstName} ${o.Customer.lastName}` : 'Guest',
      total: parseFloat(o.totalPrice).toFixed(2),
      date: o.createdAtShopify
    }));
    res.json(result);
  } catch (err) { next(err); }
});

// GET /api/analytics/orders/:tenantId (Full list)
router.get('/orders/:tenantId', async (req, res, next) => {
  try {
    const tenantId = parseInt(req.params.tenantId, 10);
    const orders = await Order.findAll({
      where: { tenantId },
      order: [['createdAtShopify', 'DESC']],
      limit: 100,
      include: [{ model: Customer, attributes: ['email', 'firstName', 'lastName'] }]
    });
    res.json(orders);
  } catch (err) { next(err); }
});

// GET /api/analytics/customers/:tenantId (Full list)
router.get('/customers/:tenantId', async (req, res, next) => {
  try {
    const tenantId = parseInt(req.params.tenantId, 10);
    const customers = await Customer.findAll({
      where: { tenantId },
      limit: 100
    });
    res.json(customers);
  } catch (err) { next(err); }
});

// GET /api/analytics/products-list/:tenantId (Full list)
router.get('/products-list/:tenantId', async (req, res, next) => {
  try {
    const tenantId = parseInt(req.params.tenantId, 10);
    const { Product } = models;
    const products = await Product.findAll({
      where: { tenantId },
      limit: 100
    });
    res.json(products);
  } catch (err) { next(err); }
});

module.exports = router;
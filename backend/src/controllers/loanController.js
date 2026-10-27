const { Loan, Item, Transaction, sequelize } = require('../models');
const { Op } = require('sequelize');

exports.index = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (status) where.status = status;

    const { rows, count } = await Loan.findAndCountAll({
      where,
      include: [{ model: Item, attributes: ['id', 'name'] }],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      loans: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit)),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.show = async (req, res) => {
  try {
    const loan = await Loan.findByPk(req.params.id, {
      include: [{ model: Item, attributes: ['id', 'name'] }],
    });
    if (!loan) return res.status(404).json({ error: 'Loan not found' });
    res.json({ loan });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { itemId, borrowerName, borrowerPhone, quantity, loanDate, dueDate, notes } = req.body;

    if (!itemId || !borrowerName || !quantity || !loanDate || !dueDate) {
      return res.status(400).json({
        error: 'Item ID, borrower name, quantity, loan date, and due date are required',
      });
    }

    const qty = parseInt(quantity);
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await sequelize.query(
      'CALL sp_buat_peminjaman(?, ?, ?, ?, ?, ?, ?, ?)',
      {
        replacements: [itemId, userId, borrowerName, borrowerPhone || null, qty, loanDate, dueDate, notes || null],
      }
    );

    const loan = await Loan.findOne({
      where: { itemId, borrowerName, quantity: qty },
      order: [['createdAt', 'DESC']],
    });

    res.status(201).json({ loan });
  } catch (error) {
    const msg = error.original?.sqlMessage || error.message;
    if (msg.includes('Insufficient stock') || msg.includes('Item not found') || msg.includes('Quantity must be greater than 0')) {
      return res.status(400).json({ error: msg });
    }
    res.status(500).json({ error: msg });
  }
};

exports.returnItem = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await sequelize.query('CALL sp_kembalikan_barang(?, ?)', {
      replacements: [req.params.id, userId],
    });

    const loan = await Loan.findByPk(req.params.id);
    res.json({ loan });
  } catch (error) {
    const msg = error.original?.sqlMessage || error.message;
    if (msg.includes('Loan not found') || msg.includes('Item already returned')) {
      return res.status(400).json({ error: msg });
    }
    res.status(500).json({ error: msg });
  }
};

exports.overdue = async (req, res) => {
  try {
    const loans = await Loan.findAll({
      where: {
        status: 'borrowed',
        dueDate: { [Op.lt]: new Date().toISOString().split('T')[0] },
      },
      include: [{ model: Item, attributes: ['id', 'name'] }],
    });

    res.json({ loans });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

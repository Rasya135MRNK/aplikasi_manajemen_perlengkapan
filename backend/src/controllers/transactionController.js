const { Transaction, Item } = require('../models');
const { Op } = require('sequelize');

exports.index = async (req, res) => {
  try {
    const { itemId, type, startDate, endDate, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (itemId) where.itemId = parseInt(itemId);
    if (type) where.type = type;
    if (startDate && endDate) {
      where.createdAt = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    }

    const { rows, count } = await Transaction.findAndCountAll({
      where,
      include: [
        { model: Item, attributes: ['id', 'name', 'sku'] },
      ],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      transactions: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit)),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

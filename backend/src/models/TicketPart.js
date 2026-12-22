const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TicketPart = sequelize.define('TicketPart', {
  ticketId: { type: DataTypes.INTEGER, allowNull: false },
  itemId: { type: DataTypes.INTEGER, allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, validate: { min: 1 } },
  unitPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  status: {
    type: DataTypes.ENUM('suggested', 'verified', 'installed', 'cancelled'),
    defaultValue: 'suggested',
  },
  source: { type: DataTypes.ENUM('rule', 'manual'), defaultValue: 'manual' },
  reason: { type: DataTypes.TEXT, allowNull: true },
  confidence: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  suggestedBy: { type: DataTypes.INTEGER, allowNull: true },
  verifiedBy: { type: DataTypes.INTEGER, allowNull: true },
  verifiedAt: { type: DataTypes.DATE, allowNull: true },
  installedAt: { type: DataTypes.DATE, allowNull: true },
  cancelledAt: { type: DataTypes.DATE, allowNull: true },
  cancelReason: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'ticket_parts',
  freezeTableName: true,
});

module.exports = TicketPart;

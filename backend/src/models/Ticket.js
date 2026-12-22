const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ticket = sequelize.define('Ticket', {
  ticketNo: { type: DataTypes.STRING(40), allowNull: false, unique: true },
  customerId: { type: DataTypes.INTEGER, allowNull: false },
  deviceBrand: { type: DataTypes.STRING(100), allowNull: true },
  deviceModel: { type: DataTypes.STRING(150), allowNull: true },
  serialNumber: { type: DataTypes.STRING(150), allowNull: true },
  deviceAccessories: { type: DataTypes.TEXT, allowNull: true },
  deviceCondition: { type: DataTypes.TEXT, allowNull: true },
  complaint: { type: DataTypes.TEXT, allowNull: false },
  diagnosisSummary: { type: DataTypes.TEXT, allowNull: true },
  status: {
    type: DataTypes.ENUM('received', 'diagnosing', 'repairing', 'ready', 'completed', 'cancelled'),
    defaultValue: 'received',
  },
  priority: { type: DataTypes.ENUM('low', 'normal', 'high'), defaultValue: 'normal' },
  estimatedCost: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  finalCost: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  promisedAt: { type: DataTypes.DATEONLY, allowNull: true },
  publicToken: { type: DataTypes.STRING(64), allowNull: false, unique: true },
  createdBy: { type: DataTypes.INTEGER, allowNull: true },
  completedAt: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'tickets',
  freezeTableName: true,
});

module.exports = Ticket;

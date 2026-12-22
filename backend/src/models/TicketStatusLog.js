const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TicketStatusLog = sequelize.define('TicketStatusLog', {
  ticketId: { type: DataTypes.INTEGER, allowNull: false },
  fromStatus: { type: DataTypes.STRING(30), allowNull: true },
  toStatus: { type: DataTypes.STRING(30), allowNull: false },
  note: { type: DataTypes.TEXT, allowNull: true },
  changedBy: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'ticket_status_logs',
  freezeTableName: true,
});

module.exports = TicketStatusLog;

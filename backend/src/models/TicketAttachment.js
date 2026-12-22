const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TicketAttachment = sequelize.define('TicketAttachment', {
  ticketId: { type: DataTypes.INTEGER, allowNull: false },
  type: { type: DataTypes.ENUM('intake', 'damage', 'completion', 'other'), defaultValue: 'other' },
  path: { type: DataTypes.STRING(255), allowNull: false },
  uploadedBy: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'ticket_attachments',
  freezeTableName: true,
});

module.exports = TicketAttachment;

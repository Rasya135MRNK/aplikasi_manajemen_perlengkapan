const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DiagnosisLog = sequelize.define('DiagnosisLog', {
  ticketId: { type: DataTypes.INTEGER, allowNull: false },
  inputText: { type: DataTypes.TEXT, allowNull: false },
  inputSource: { type: DataTypes.ENUM('text', 'voice'), defaultValue: 'text' },
  matchedRules: { type: DataTypes.JSON, allowNull: true },
  suggestedItemIds: { type: DataTypes.JSON, allowNull: true },
  createdBy: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'diagnosis_logs',
  freezeTableName: true,
});

module.exports = DiagnosisLog;

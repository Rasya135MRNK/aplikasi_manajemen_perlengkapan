const sequelize = require('../config/database');

const User = require('./User');
const Category = require('./Category');
const Item = require('./Item');
const Transaction = require('./Transaction');
const Loan = require('./Loan');
const Notification = require('./Notification');
const Customer = require('./Customer');
const Ticket = require('./Ticket');
const TicketPart = require('./TicketPart');
const TicketStatusLog = require('./TicketStatusLog');
const StockMovement = require('./StockMovement');
const SymptomRule = require('./SymptomRule');
const DiagnosisLog = require('./DiagnosisLog');
const TicketAttachment = require('./TicketAttachment');

// Existing relations (legacy, kept for compatibility)
User.hasMany(Transaction, { foreignKey: 'userId' });
Transaction.belongsTo(User, { foreignKey: 'userId' });

Category.hasMany(Item, { foreignKey: 'categoryId' });
Item.belongsTo(Category, { foreignKey: 'categoryId' });

Item.hasMany(Transaction, { foreignKey: 'itemId' });
Transaction.belongsTo(Item, { foreignKey: 'itemId' });

Item.hasMany(Loan, { foreignKey: 'itemId' });
Loan.belongsTo(Item, { foreignKey: 'itemId' });

User.hasMany(Loan, { foreignKey: 'userId' });
Loan.belongsTo(User, { foreignKey: 'userId' });

Item.hasMany(Notification, { foreignKey: 'itemId' });
Notification.belongsTo(Item, { foreignKey: 'itemId' });

User.hasMany(Notification, { foreignKey: 'userId' });
Notification.belongsTo(User, { foreignKey: 'userId' });

// Bengkel relations
Customer.hasMany(Ticket, { foreignKey: 'customerId' });
// as 'customer' agar alias include/JSON konsisten lowercase
// (default belongsTo tanpa `as` akan memakai nama model: 'Customer')
Ticket.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

User.hasMany(Ticket, { foreignKey: 'createdBy', as: 'createdTickets' });
Ticket.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

Ticket.hasMany(TicketStatusLog, { foreignKey: 'ticketId', as: 'statusLogs' });
TicketStatusLog.belongsTo(Ticket, { foreignKey: 'ticketId' });
User.hasMany(TicketStatusLog, { foreignKey: 'changedBy' });
TicketStatusLog.belongsTo(User, { foreignKey: 'changedBy', as: 'changer' });

Ticket.hasMany(TicketPart, { foreignKey: 'ticketId', as: 'parts' });
TicketPart.belongsTo(Ticket, { foreignKey: 'ticketId' });
Item.hasMany(TicketPart, { foreignKey: 'itemId' });
TicketPart.belongsTo(Item, { foreignKey: 'itemId' });
User.hasMany(TicketPart, { foreignKey: 'suggestedBy', as: 'suggestedParts' });
TicketPart.belongsTo(User, { foreignKey: 'suggestedBy', as: 'suggester' });
User.hasMany(TicketPart, { foreignKey: 'verifiedBy', as: 'verifiedParts' });
TicketPart.belongsTo(User, { foreignKey: 'verifiedBy', as: 'verifier' });

Item.hasMany(StockMovement, { foreignKey: 'itemId' });
StockMovement.belongsTo(Item, { foreignKey: 'itemId' });
User.hasMany(StockMovement, { foreignKey: 'userId' });
StockMovement.belongsTo(User, { foreignKey: 'userId' });

Ticket.hasMany(DiagnosisLog, { foreignKey: 'ticketId', as: 'diagnosisLogs' });
DiagnosisLog.belongsTo(Ticket, { foreignKey: 'ticketId' });
User.hasMany(DiagnosisLog, { foreignKey: 'createdBy' });
DiagnosisLog.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

SymptomRule.belongsTo(Item, { foreignKey: 'itemId' });
Item.hasMany(SymptomRule, { foreignKey: 'itemId' });
SymptomRule.belongsTo(Category, { foreignKey: 'categoryId' });
Category.hasMany(SymptomRule, { foreignKey: 'categoryId' });

Ticket.hasMany(TicketAttachment, { foreignKey: 'ticketId', as: 'attachments' });
TicketAttachment.belongsTo(Ticket, { foreignKey: 'ticketId' });
User.hasMany(TicketAttachment, { foreignKey: 'uploadedBy' });
TicketAttachment.belongsTo(User, { foreignKey: 'uploadedBy', as: 'uploader' });

module.exports = {
  sequelize,
  User,
  Category,
  Item,
  Transaction,
  Loan,
  Notification,
  Customer,
  Ticket,
  TicketPart,
  TicketStatusLog,
  StockMovement,
  SymptomRule,
  DiagnosisLog,
  TicketAttachment,
};

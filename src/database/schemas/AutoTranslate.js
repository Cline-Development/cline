// Developed by LivingYuji
const { DataTypes } = require('sequelize');
const sequelize = require('../sequelize');

const AutoTranslate = sequelize.define('AutoTranslate', {
  guildId: { type: DataTypes.STRING, allowNull: false },
  channelId: { type: DataTypes.STRING, allowNull: false, unique: true },
  sourceLang: { type: DataTypes.STRING, allowNull: false, defaultValue: 'auto' },
  targetLang: { type: DataTypes.STRING, allowNull: false },
  enabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  createdBy: { type: DataTypes.STRING, allowNull: false },
}, {
  tableName: 'auto_translates',
  timestamps: true,
});

module.exports = AutoTranslate;

'use strict';

const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class detail_transaksi extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // BelongsTo associations for menu and transaksi models
      this.belongsTo(models.menu, {
        foreignKey: 'id_menu',
        as: 'menu' // Using a more descriptive alias for clarity
      });

      this.belongsTo(models.transaksi, {
        foreignKey: 'id_transaksi',
        as: 'transaksi' // Using a more descriptive alias for clarity
      });
    }
  }

  detail_transaksi.init({
    id_detail_transaksi: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    id_transaksi: {
      type: DataTypes.INTEGER,
      allowNull: false, // Explicitly define foreign key constraints
      references: {
        model: 'transaksis', // Assuming 'transaksis' is the actual table name
        key: 'id_transaksi'
      }
    },
    id_menu: {
      type: DataTypes.INTEGER,
      allowNull: false, // Explicitly define foreign key constraints
      references: {
        model: 'menus', // Assuming 'menus' is the actual table name
        key: 'id_menu'
      }
    },
    harga: DataTypes.INTEGER,
    quantity: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'detail_transaksi',
  });

  return detail_transaksi;
};
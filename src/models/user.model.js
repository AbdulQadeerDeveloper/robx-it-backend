const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbconfig");

const User = sequelize.define("User", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  designation: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

async function syncUserModel() {
  try {
    await User.sync();
    console.log("User model synced");
  } catch (error) {
    console.error("Error syncing User model:", error);
  }
}

module.exports = { User, syncUserModel };

const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbconfig");

const Admin = sequelize.define(
  "Admin",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM("admin", "author", "superadmin"),
      allowNull: false,
      defaultValue: "admin",
    },
    token: {
      type: DataTypes.STRING,
      allowNull: true
    }
  },
  {
    timestamps: true,
  }
);

// ✅ Sync function
async function syncAdminModel() {
  try {
    await Admin.sync({ alter: true }); // Table update karega (alter mode)
    console.log("✅ Admin model synced with DB");
  } catch (error) {
    console.error("Error syncing Admin model:", error);
  }
}

// ✅ Export dono cheezein
module.exports = { Admin, syncAdminModel };

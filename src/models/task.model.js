const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/dbconfig");
const { User } = require("./user.model"); // Link task to user

const Task = sequelize.define("Task", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  userId: { // Assign to a specific user
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: "id",
    },
    onDelete: "CASCADE",
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  priority: {
    type: DataTypes.ENUM("low", "normal", "high","urgent"),
    defaultValue: "normal",
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("to-do", "in-progress", "need-review", "done"),
    defaultValue: "to-do",
    allowNull: false,
  },
}, {
  timestamps: true
});

// Relationship
User.hasMany(Task, { foreignKey: "userId", as: "tasks" });
Task.belongsTo(User, { foreignKey: "userId", as: "assignedUser" });

async function syncTaskModel() {
  try {
    await Task.sync({alter:true});
    console.log("Task model synced");
  } catch (error) {
    console.error("Error syncing Task model:", error);
  }
}

module.exports = { Task, syncTaskModel };

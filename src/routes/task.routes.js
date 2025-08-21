const express = require("express");
const { Task } = require("../models/task.model");
const { User } = require("../models/user.model");

const router = express.Router();

// Create Task
router.post("/add", async (req, res) => {
  try {
    const { title, description, userId, dueDate, priority, status } = req.body;

    // Check if assigned user exists
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: "Assigned user not found" });

    const task = await Task.create({
      title,
      description,
      userId,
      dueDate,
      priority,
      status
    });

    res.status(201).json({ message: "Task created", task });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all tasks with assigned user details
router.get("/getAll", async (req, res) => {
  try {
    const tasks = await Task.findAll({
      include: { model: User, as: "assignedUser", attributes: ["id", "name", "phone"] }
    });
    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get tasks with pagination
router.get("/getAllpagi", async (req, res) => {
  try {
    let { page, limit } = req.query;

    // Defaults
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 4; // 4 cards per page

    const offset = (page - 1) * limit;

    const { count, rows: tasks } = await Task.findAndCountAll({
      include: { model: User, as: "assignedUser", attributes: ["id", "name", "phone"] },
      limit,
      offset,
      order: [["createdAt", "DESC"]],
    });

    res.json({
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      tasks,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});


// Get task by ID
router.get("/get/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findByPk(id, {
      include: { model: User, as: "assignedUser", attributes: ["id", "name", "phone"] }
    });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});



// Delete task by ID
router.delete("/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Task.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});


// ✅ Update Task by ID
router.put("/update/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, userId, dueDate, priority, status } = req.body;

    // Check if task exists
    const task = await Task.findByPk(id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Check if assigned user exists
    if (userId) {
      const user = await User.findByPk(userId);
      if (!user) return res.status(404).json({ message: "Assigned user not found" });
    }

    // Update task
    await task.update({
      title,
      description,
      userId,
      dueDate,
      priority,
      status,
    });

    // Fetch updated with assigned user details
    const updatedTask = await Task.findByPk(id, {
      include: { model: User, as: "assignedUser", attributes: ["id", "name", "phone"] },
    });

    res.json({ message: "Task updated successfully", task: updatedTask });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

const db = require("../config/db");
const bcrypt = require("bcryptjs");

const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT u.id, u.full_name, u.email, u.status, u.created_at, r.role_name as role 
      FROM users u 
      JOIN roles r ON u.role_id = r.id
    `);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const createUser = async (req, res) => {
  const { full_name, email, password, role_id } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (full_name, email, password, role_id) VALUES (?, ?, ?, ?)",
      [full_name, email, hashedPassword, role_id]
    );
    res.status(201).json({ id: result.insertId, message: "User created." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const updateUser = async (req, res) => {
  const { id } = req.params;
  const { full_name, email, role_id, status } = req.body;
  try {
    await db.query(
      "UPDATE users SET full_name=?, email=?, role_id=?, status=? WHERE id=?",
      [full_name, email, role_id, status, id]
    );
    res.json({ message: "User updated." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM users WHERE id=?", [id]);
    res.json({ message: "User deleted." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

// Get own profile (any authenticated user)
const getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.full_name, u.email, u.status, u.created_at, r.role_name as role
       FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?`,
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: "User not found." });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

// Update own profile (any authenticated user)
const updateProfile = async (req, res) => {
  const { full_name, email, current_password, new_password } = req.body;
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE id=?", [req.user.id]);
    if (!rows.length) return res.status(404).json({ error: "User not found." });

    let updates = "full_name=?, email=?";
    let params = [full_name, email];

    if (new_password) {
      if (!current_password) return res.status(400).json({ error: "Current password required to set new password." });
      const valid = await bcrypt.compare(current_password, rows[0].password);
      if (!valid) return res.status(400).json({ error: "Current password is incorrect." });
      const hashed = await bcrypt.hash(new_password, 10);
      updates += ", password=?";
      params.push(hashed);
    }

    params.push(req.user.id);
    await db.query(`UPDATE users SET ${updates} WHERE id=?`, params);
    res.json({ message: "Profile updated successfully." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

module.exports = { getAllUsers, createUser, updateUser, deleteUser, getProfile, updateProfile };

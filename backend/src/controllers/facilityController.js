const db = require("../config/db");

const getAllFacilities = async (req, res) => {
  try {
    const [facilities] = await db.query(`
      SELECT f.*, r.region_name 
      FROM facilities f 
      JOIN regions r ON f.region_id = r.id
    `);
    res.json(facilities);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const createFacility = async (req, res) => {
  const { facility_name, region_id, address, facility_type, status } = req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO facilities (facility_name, region_id, address, facility_type, status) VALUES (?, ?, ?, ?, ?)",
      [facility_name, region_id, address, facility_type, status || 'ACTIVE']
    );
    res.status(201).json({ id: result.insertId, message: "Facility created." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const updateFacility = async (req, res) => {
  const { id } = req.params;
  const { facility_name, region_id, address, facility_type, status } = req.body;
  try {
    await db.query(
      "UPDATE facilities SET facility_name=?, region_id=?, address=?, facility_type=?, status=? WHERE id=?",
      [facility_name, region_id, address, facility_type, status, id]
    );
    res.json({ message: "Facility updated." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const deleteFacility = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM facilities WHERE id=?", [id]);
    res.json({ message: "Facility deleted." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

module.exports = { getAllFacilities, createFacility, updateFacility, deleteFacility };
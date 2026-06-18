const db = require("../config/db");

const getAllRegions = async (req, res) => {
  try {
    const [regions] = await db.query("SELECT * FROM regions");
    res.json(regions);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const createRegion = async (req, res) => {
  const { region_name, city } = req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO regions (region_name, city) VALUES (?, ?)",
      [region_name, city]
    );
    res.status(201).json({ id: result.insertId, message: "Region created." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const updateRegion = async (req, res) => {
  const { id } = req.params;
  const { region_name, city } = req.body;
  try {
    await db.query(
      "UPDATE regions SET region_name=?, city=? WHERE id=?",
      [region_name, city, id]
    );
    res.json({ message: "Region updated." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const deleteRegion = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM regions WHERE id=?", [id]);
    res.json({ message: "Region deleted." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

module.exports = { getAllRegions, createRegion, updateRegion, deleteRegion };

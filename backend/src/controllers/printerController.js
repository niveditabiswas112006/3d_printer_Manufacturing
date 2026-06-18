const db = require("../config/db");

const getAllPrinters = async (req, res) => {
  try {
    const [printers] = await db.query(`
      SELECT p.*, f.facility_name 
      FROM printers p 
      JOIN facilities f ON p.facility_id = f.id
    `);
    res.json(printers);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const createPrinter = async (req, res) => {
  const { printer_code, printer_name, printer_type, manufacturer, model_name, facility_id, status } = req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO printers (printer_code, printer_name, printer_type, manufacturer, model_name, facility_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [printer_code, printer_name, printer_type, manufacturer, model_name, facility_id, status || 'IDLE']
    );
    res.status(201).json({ id: result.insertId, message: "Printer created." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const updatePrinter = async (req, res) => {
  const { id } = req.params;
  const { printer_code, printer_name, printer_type, manufacturer, model_name, facility_id, status } = req.body;
  try {
    await db.query(
      "UPDATE printers SET printer_code=?, printer_name=?, printer_type=?, manufacturer=?, model_name=?, facility_id=?, status=? WHERE id=?",
      [printer_code, printer_name, printer_type, manufacturer, model_name, facility_id, status, id]
    );
    res.json({ message: "Printer updated." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const deletePrinter = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM printers WHERE id=?", [id]);
    res.json({ message: "Printer deleted." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

module.exports = { getAllPrinters, createPrinter, updatePrinter, deletePrinter };
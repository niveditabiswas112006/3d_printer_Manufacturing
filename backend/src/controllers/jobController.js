const db = require("../config/db");

const getAllJobs = async (req, res) => {
  try {
    const [jobs] = await db.query(`
      SELECT j.*, p.printer_name, u.full_name as assigned_user 
      FROM print_jobs j 
      LEFT JOIN printers p ON j.printer_id = p.id 
      LEFT JOIN users u ON j.assigned_to = u.id
    `);
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const createJob = async (req, res) => {
  const { job_code, job_name, customer_name, material, quantity, priority, estimated_hours, printer_id } = req.body;

  if (!job_name) return res.status(400).json({ error: 'job_name is required' });

  // DB ENUM only accepts HIGH, MEDIUM, LOW — map URGENT → HIGH
  const DB_PRIORITIES = ['HIGH', 'MEDIUM', 'LOW'];
  const safePriority = DB_PRIORITIES.includes(priority) ? priority : 'HIGH';

  try {
    const [result] = await db.query(
      "INSERT INTO print_jobs (job_code, job_name, customer_name, material, quantity, priority, estimated_hours, printer_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [job_code, job_name, customer_name || null, material || 'PLA', parseInt(quantity) || 1, safePriority, estimated_hours || null, printer_id || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Job created.' });
  } catch (err) {
    console.error('createJob error:', err.message);
    res.status(500).json({ error: 'Server error.', detail: err.message });
  }
};

const updateJob = async (req, res) => {
  const { id } = req.params;
  const { printer_id, assigned_to, status, priority, estimated_hours } = req.body;
  try {
    await db.query(
      "UPDATE print_jobs SET printer_id=?, assigned_to=?, status=?, priority=?, estimated_hours=? WHERE id=?",
      [printer_id, assigned_to, status, priority, estimated_hours, id]
    );
    res.json({ message: "Job updated." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const deleteJob = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM print_jobs WHERE id=?", [id]);
    res.json({ message: "Job deleted." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const approveJob = async (req, res) => {
  const { id } = req.params;
  const { status, remarks } = req.body;

  const VALID_STATUSES = ['APPROVED', 'REJECTED', 'RUNNING', 'QC', 'COMPLETED'];

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status: ${status}. Must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  try {
    const user_id = req.user.id;

    // Only insert into approvals table for actual approval decisions
    // (approvals.status ENUM only supports: PENDING, APPROVED, REJECTED)
    if (status === 'APPROVED' || status === 'REJECTED') {
      await db.query(
        "INSERT INTO approvals (job_id, approved_by, approval_type, status, remarks) VALUES (?, ?, ?, ?, ?)",
        [id, user_id, 'MANAGER_APPROVAL', status, remarks || `Job ${status.toLowerCase()} by manager`]
      );
    }

    // Update job status for ALL transitions
    const [result] = await db.query(
      "UPDATE print_jobs SET status=? WHERE id=?",
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: `Job #${id} not found.` });
    }

    res.json({ message: `Job #${id} status updated to ${status}`, status });
  } catch (err) {
    console.error('approveJob error:', err.code, err.message);
    res.status(500).json({ error: 'Server error.', detail: err.message, code: err.code });
  }
};

module.exports = { getAllJobs, createJob, updateJob, deleteJob, approveJob };
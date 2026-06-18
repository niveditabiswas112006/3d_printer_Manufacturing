const db = require("../config/db");

const getAdminDashboard = async (req, res) => {
  try {
    const [[users]] = await db.query("SELECT COUNT(*) as total FROM users");
    const [[regions]] = await db.query("SELECT COUNT(*) as total FROM regions");
    const [[facilities]] = await db.query("SELECT COUNT(*) as total FROM facilities");
    const [[printers]] = await db.query("SELECT COUNT(*) as total FROM printers");
    const [[jobs]] = await db.query("SELECT COUNT(*) as total FROM print_jobs");

    res.json({
      totalUsers: users.total,
      totalRegions: regions.total,
      totalFacilities: facilities.total,
      totalPrinters: printers.total,
      totalJobs: jobs.total
    });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const getManagerDashboard = async (req, res) => {
  try {
    const [[pending]] = await db.query("SELECT COUNT(*) as total FROM print_jobs WHERE status='PENDING'");
    const [[running]] = await db.query("SELECT COUNT(*) as total FROM print_jobs WHERE status='RUNNING'");
    const [[completed]] = await db.query("SELECT COUNT(*) as total FROM print_jobs WHERE status='COMPLETED'");

    res.json({
      pendingApprovals: pending.total,
      runningJobs: running.total,
      completedJobs: completed.total
    });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const getOperatorDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const [jobs] = await db.query("SELECT * FROM print_jobs WHERE assigned_to=?", [userId]);
    res.json({
      assignedJobs: jobs.length,
      jobs: jobs
    });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
};

const getExecutiveDashboard = async (req, res) => {
  try {
    const [[users]] = await db.query("SELECT COUNT(*) as total FROM users");
    const [[regions]] = await db.query("SELECT COUNT(*) as total FROM regions");
    const [[facilities]] = await db.query("SELECT COUNT(*) as total FROM facilities");
    const [[printers]] = await db.query("SELECT COUNT(*) as total FROM printers");
    const [[jobs]] = await db.query("SELECT COUNT(*) as total FROM print_jobs");
    const [[completedJobs]] = await db.query("SELECT COUNT(*) as total FROM print_jobs WHERE status='COMPLETED'");
    const [[revenueResult]] = await db.query("SELECT SUM(quantity * 150) as total FROM print_jobs WHERE status='COMPLETED'");
    const [[costs]] = await db.query("SELECT SUM(monthly_cost) as total FROM infrastructure_costs");
    const [[avgUtilResult]] = await db.query("SELECT AVG(utilization_percentage) as total FROM printers");

    const [regionalPerformance] = await db.query(`
      SELECT r.region_name, COUNT(j.id) as jobs_count, IFNULL(AVG(p.utilization_percentage), 0) as avg_utilization
      FROM regions r
      LEFT JOIN facilities f ON f.region_id = r.id
      LEFT JOIN printers p ON p.facility_id = f.id
      LEFT JOIN print_jobs j ON j.printer_id = p.id
      GROUP BY r.id, r.region_name
    `);

    const successRate = jobs.total > 0 ? (completedJobs.total / jobs.total) * 100 : 0;

    res.json({
      totalUsers: users.total,
      totalRegions: regions.total,
      totalFacilities: facilities.total,
      totalPrinters: printers.total,
      totalJobs: jobs.total,
      revenue: revenueResult.total || 0,
      utilization: parseFloat(avgUtilResult.total || 0).toFixed(1),
      successRate: parseFloat(successRate).toFixed(1),
      costAnalysis: costs.total || 0,
      regionalPerformance
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
};

module.exports = { getAdminDashboard, getManagerDashboard, getOperatorDashboard, getExecutiveDashboard };
const db = require("../config/db");
const PDFDocument = require("pdfkit");

const getAnalyticsData = async (req, res) => {
  try {
    const [rawJobsByRegion] = await db.query(`
      SELECT r.region_name, COUNT(j.id) as count
      FROM regions r
      LEFT JOIN facilities f ON f.region_id = r.id
      LEFT JOIN printers p ON p.facility_id = f.id
      LEFT JOIN print_jobs j ON j.printer_id = p.id
      GROUP BY r.id, r.region_name
    `);
    const jobsByRegion = rawJobsByRegion.map(r => ({
      region_name: r.region_name || 'Unknown',
      count: parseInt(r.count || 0)
    }));

    const [rawStatusDistribution] = await db.query(`
      SELECT status, COUNT(id) as count
      FROM print_jobs
      GROUP BY status
    `);
    const statusDistribution = rawStatusDistribution.map(s => ({
      status: s.status,
      count: parseInt(s.count || 0)
    }));

    const [rawPrinterUtilization] = await db.query(`
      SELECT printer_code, printer_name, utilization_percentage as utilization
      FROM printers
    `);
    const printerUtilization = rawPrinterUtilization.map(p => ({
      printer_name: p.printer_name || p.printer_code || 'Unnamed Printer',
      utilization: parseFloat(p.utilization || 0)
    }));

    const [rawProductionTrends] = await db.query(`
      SELECT DATE_FORMAT(created_at, '%b %d') as date, COUNT(id) as count
      FROM print_jobs
      GROUP BY DATE(created_at), DATE_FORMAT(created_at, '%b %d')
      ORDER BY MIN(created_at) ASC
    `);
    const productionTrends = rawProductionTrends.map(t => ({
      date: t.date,
      count: parseInt(t.count || 0)
    }));

    const [rawCostBreakdown] = await db.query(`
      SELECT service_category as category, SUM(monthly_cost) as cost
      FROM infrastructure_costs
      GROUP BY service_category
    `);
    const costBreakdown = rawCostBreakdown.map(c => ({
      category: c.category || 'Other',
      cost: parseFloat(c.cost || 0)
    }));

    res.json({
      jobsByRegion,
      statusDistribution,
      printerUtilization,
      productionTrends,
      costBreakdown
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
};

const downloadReportPdf = async (req, res) => {
  try {
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-disposition', 'attachment; filename="report.pdf"');
    res.setHeader('Content-type', 'application/pdf');
    
    doc.pipe(res);
    
    // Header
    doc.fontSize(22).text('3DPrint Additive Manufacturing Cloud', { align: 'center' });
    doc.fontSize(12).text('System Status & Production Report', { align: 'center' });
    doc.text('Generated at: ' + new Date().toLocaleString(), { align: 'center' });
    doc.moveDown(2);
    
    // Summary Metrics
    doc.fontSize(14).text('1. System Summary', { underline: true });
    const [[jobsCount]] = await db.query("SELECT COUNT(*) as total FROM print_jobs");
    const [[printersCount]] = await db.query("SELECT COUNT(*) as total FROM printers");
    const [[completedJobs]] = await db.query("SELECT COUNT(*) as total FROM print_jobs WHERE status='COMPLETED'");
    const [[usersCount]] = await db.query("SELECT COUNT(*) as total FROM users");
    
    doc.fontSize(11);
    doc.text(`Total Users Registered: ${usersCount.total}`);
    doc.text(`Total Active Printers: ${printersCount.total}`);
    doc.text(`Total Print Jobs: ${jobsCount.total} (${completedJobs.total} Completed)`);
    doc.moveDown(2);

    // Printer list
    doc.fontSize(14).text('2. Printer Fleet Status', { underline: true });
    const [printers] = await db.query("SELECT printer_code, printer_name, printer_type, status, utilization_percentage FROM printers");
    printers.forEach(p => {
      doc.fontSize(10).text(`[${p.printer_code}] ${p.printer_name} (${p.printer_type}) | Status: ${p.status} | Utilization: ${p.utilization_percentage}%`);
    });
    doc.moveDown(2);

    // Recent jobs
    doc.fontSize(14).text('3. Recent Print Jobs', { underline: true });
    const [jobs] = await db.query("SELECT job_code, job_name, material, quantity, status FROM print_jobs LIMIT 50");
    jobs.forEach(j => {
      doc.fontSize(10).text(`[${j.job_code || 'PENDING'}] ${j.job_name} | Material: ${j.material} | Qty: ${j.quantity} | Status: ${j.status}`);
    });
    
    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
};

const downloadReportCsv = async (req, res) => {
  try {
    const [jobs] = await db.query(`
      SELECT j.job_code, j.job_name, j.customer_name, j.material, j.quantity, j.priority, j.status, j.estimated_hours, j.created_at, p.printer_name
      FROM print_jobs j
      LEFT JOIN printers p ON j.printer_id = p.id
    `);

    // Manually build CSV
    const headers = ["Job Code", "Job Name", "Customer", "Material", "Quantity", "Priority", "Status", "Estimated Hours", "Created At", "Assigned Printer"];
    
    const rows = jobs.map(j => [
      j.job_code || '',
      j.job_name || '',
      j.customer_name || '',
      j.material || '',
      j.quantity || 0,
      j.priority || '',
      j.status || '',
      j.estimated_hours || '',
      j.created_at ? new Date(j.created_at).toISOString() : '',
      j.printer_name || 'Unassigned'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    res.setHeader('Content-disposition', 'attachment; filename="print_jobs_report.csv"');
    res.setHeader('Content-type', 'text/csv');
    res.send(csvContent);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
};

module.exports = { getAnalyticsData, downloadReportPdf, downloadReportCsv };
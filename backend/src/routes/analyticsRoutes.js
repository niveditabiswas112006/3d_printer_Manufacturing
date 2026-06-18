const express = require("express");
const { getAnalyticsData, downloadReportPdf, downloadReportCsv } = require("../controllers/analyticsController");
const authenticate = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");
const auditLog = require("../middleware/auditMiddleware");

const router = express.Router();

router.use(authenticate);

router.get("/", checkRole(["ADMIN", "EXECUTIVE", "MANAGER"]), getAnalyticsData);
router.get("/report/pdf", checkRole(["ADMIN", "EXECUTIVE", "MANAGER", "AUDITOR"]), auditLog("Downloaded PDF Report"), downloadReportPdf);
router.get("/report/csv", checkRole(["ADMIN", "EXECUTIVE", "MANAGER", "AUDITOR"]), auditLog("Downloaded CSV Report"), downloadReportCsv);

module.exports = router;
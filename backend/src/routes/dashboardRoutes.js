const express = require("express");
const { getAdminDashboard, getManagerDashboard, getOperatorDashboard, getExecutiveDashboard } = require("../controllers/dashboardController");
const authenticate = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authenticate);

router.get("/admin", checkRole(["ADMIN"]), getAdminDashboard);
router.get("/manager", checkRole(["MANAGER", "ADMIN"]), getManagerDashboard);
router.get("/operator", checkRole(["OPERATOR", "ADMIN"]), getOperatorDashboard);
router.get("/executive", checkRole(["EXECUTIVE", "ADMIN"]), getExecutiveDashboard);

module.exports = router;
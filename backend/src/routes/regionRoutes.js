const express = require("express");
const { getAllRegions, createRegion, updateRegion, deleteRegion } = require("../controllers/regionController");
const authenticate = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");
const auditLog = require("../middleware/auditMiddleware");

const router = express.Router();

router.use(authenticate);

router.get("/", getAllRegions);
router.post("/", checkRole(["ADMIN", "MANAGER"]), auditLog("Created new region"), createRegion);
router.put("/:id", checkRole(["ADMIN", "MANAGER"]), auditLog("Updated region"), updateRegion);
router.delete("/:id", checkRole(["ADMIN"]), auditLog("Deleted region"), deleteRegion);

module.exports = router;
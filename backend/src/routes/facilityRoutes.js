const express = require("express");
const { getAllFacilities, createFacility, updateFacility, deleteFacility } = require("../controllers/facilityController");
const authenticate = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");
const auditLog = require("../middleware/auditMiddleware");

const router = express.Router();

router.use(authenticate);

router.get("/", getAllFacilities);
router.post("/", checkRole(["ADMIN", "MANAGER"]), auditLog("Created new facility"), createFacility);
router.put("/:id", checkRole(["ADMIN", "MANAGER"]), auditLog("Updated facility"), updateFacility);
router.delete("/:id", checkRole(["ADMIN"]), auditLog("Deleted facility"), deleteFacility);

module.exports = router;
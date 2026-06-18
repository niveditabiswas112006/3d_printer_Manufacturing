const express = require("express");
const { getAllJobs, createJob, updateJob, deleteJob, approveJob } = require("../controllers/jobController");
const authenticate = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");
const auditLog = require("../middleware/auditMiddleware");

const router = express.Router();

router.use(authenticate);

router.get("/", getAllJobs);
router.post("/", checkRole(["ADMIN", "MANAGER", "OPERATOR"]), auditLog("Created new print job"), createJob);
router.put("/:id", checkRole(["ADMIN", "MANAGER", "OPERATOR"]), auditLog("Updated print job"), updateJob);
router.delete("/:id", checkRole(["ADMIN", "MANAGER"]), auditLog("Deleted print job"), deleteJob);

router.post("/:id/approve", checkRole(["ADMIN", "MANAGER"]), auditLog("Approved/Rejected print job"), approveJob);

module.exports = router;
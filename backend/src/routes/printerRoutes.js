const express = require("express");
const { getAllPrinters, createPrinter, updatePrinter, deletePrinter } = require("../controllers/printerController");
const authenticate = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");
const auditLog = require("../middleware/auditMiddleware");

const router = express.Router();

router.use(authenticate);

router.get("/", getAllPrinters);
router.post("/", checkRole(["ADMIN", "MANAGER"]), auditLog("Created new printer"), createPrinter);
router.put("/:id", checkRole(["ADMIN", "MANAGER", "OPERATOR"]), auditLog("Updated printer"), updatePrinter);
router.delete("/:id", checkRole(["ADMIN"]), auditLog("Deleted printer"), deletePrinter);

module.exports = router;

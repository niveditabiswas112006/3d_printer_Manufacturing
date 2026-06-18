const express = require("express");
const { login, getMe } = require("../controllers/authController");
const authenticate = require("../middleware/authMiddleware");
const auditLog = require("../middleware/auditMiddleware");

const router = express.Router();

router.post("/login", auditLog(req => `User logged in with email: ${req.body.email}`), login);
router.get("/me", authenticate, getMe);

module.exports = router;
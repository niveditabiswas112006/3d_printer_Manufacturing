const express = require("express");
const { getAllUsers, createUser, updateUser, deleteUser, getProfile, updateProfile } = require("../controllers/userController");
const authenticate = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");
const auditLog = require("../middleware/auditMiddleware");

const router = express.Router();

router.use(authenticate);

// Profile routes — accessible to ALL roles (self-service)
router.get("/profile/me", getProfile);
router.put("/profile/me", updateProfile);

// Admin-only user management
router.use(checkRole(["ADMIN"]));
router.get("/", getAllUsers);
router.post("/", auditLog("Created new user"), createUser);
router.put("/:id", auditLog("Updated user details"), updateUser);
router.delete("/:id", auditLog("Deleted user"), deleteUser);

module.exports = router;
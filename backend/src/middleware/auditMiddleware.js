const db = require("../config/db");

const auditLog = (actionDescription) => {
  return async (req, res, next) => {
    try {
      const userId = req.user ? req.user.id : null;
      const finalAction = typeof actionDescription === 'function' ? actionDescription(req) : actionDescription;
      
      if (userId) {
        await db.query("INSERT INTO audit_logs (user_id, action) VALUES (?, ?)", [userId, finalAction]);
      }
    } catch (err) {
      console.error("Audit log error:", err);
    }
    next();
  };
};

module.exports = auditLog;

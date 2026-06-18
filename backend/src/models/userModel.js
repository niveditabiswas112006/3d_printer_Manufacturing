const db = require("../config/db");

const getAllUsers = (callback) => {
  db.query(
    `
    SELECT users.id,
           users.full_name,
           users.email,
           roles.role_name,
           users.status
    FROM users
    JOIN roles
    ON users.role_id = roles.id
    `,
    callback
  );
};

module.exports = {
  getAllUsers
};
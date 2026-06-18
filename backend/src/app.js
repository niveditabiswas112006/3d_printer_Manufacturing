require("dotenv").config();

const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");

const app = express();

const userRoutes =
require("./routes/userRoutes");

const facilityRoutes =
require("./routes/facilityRoutes");

const dashboardRoutes =
require("./routes/dashboardRoutes");

const regionRoutes =
require("./routes/regionRoutes");

const printerRoutes =
require("./routes/printerRoutes");

const jobRoutes =
require("./routes/jobRoutes");

const analyticsRoutes =
require("./routes/analyticsRoutes");


app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/regions",regionRoutes);
app.use("/api/printers",printerRoutes);
app.use("/api/jobs",jobRoutes);
app.use("/api/dashboard",dashboardRoutes);
app.use("/api/facilities",facilityRoutes);
app.use("/api/analytics",analyticsRoutes);

app.get("/", (req, res) => {
    res.json({ message: "3DPrint Cloud Platform API", status: "running", version: "1.0.0" });
});

// API root health check — shows all available route groups
app.get("/api", (req, res) => {
    res.json({
        message: "3DPrint Cloud Platform API",
        status: "running ✅",
        version: "1.0.0",
        endpoints: [
            "/api/auth",
            "/api/users",
            "/api/regions",
            "/api/printers",
            "/api/jobs",
            "/api/dashboard",
            "/api/facilities",
            "/api/analytics"
        ]
    });
});

// 404 fallback for unmatched routes
app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
});
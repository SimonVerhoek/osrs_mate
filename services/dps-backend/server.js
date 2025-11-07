import express from "express";
import { calculateDPS } from "../../externals/osrs-dps-calc/src/calc/dps.js"; // adjust if path differs

const app = express();
app.use(express.json());

// DPS calculation endpoint
app.post("/dps", (req, res) => {
    const { weapon, stats, enemyDef } = req.body;

    try {
        const dps = calculateDPS({ weapon, stats, enemyDef });
        res.json({ dps });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to calculate DPS" });
    }
});

// Optional: health check
app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`DPS backend running on port ${PORT}`));

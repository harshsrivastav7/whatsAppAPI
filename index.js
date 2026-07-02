const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware 
app.use(cors());
app.use(express.json());

let mockData = [
    { id: 1, city: "Delhi", metalPrice: 2.50, metalType: "Iron", date: "02/07/2026", time: "12:33" },
    { id: 2, city: "Noida", metalPrice: 3.50, metalType: "Copper", date: "02/07/2026", time: "17:33" },
    { id: 3, city: "Punjab", metalPrice: 7.50, metalType: "Aluminium", date: "02/07/2026", time: "18:33" },
    { id: 4, city: "Mumbai", metalPrice: 9.50, metalType: "Copper", date: "02/07/2026", time: "01:33" },
    { id: 5, city: "Chennai", metalPrice: 1.50, metalType: "Iron", date: "02/07/2026", time: "09:33" },
    { id: 6, city: "Assam", metalPrice: 5.50, metalType: "Steel", date: "02/07/2026", time: "19:33" },
];


app.get('/', (req, res) => {
    console.log("📊 Data fetched directly from root URL");
    res.json(mockData);
});

app.get('/api/data', (req, res) => {
    res.json(mockData);
});

app.post('/api/whatsapp-webhook', (req, res) => {
    try {
        console.log("📥 Incoming automated payload...");

        const messagePayload = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

        if (!messagePayload) {
            return res.status(400).json({ error: "Structure format mismatch. Meta parameters missing." });
        }

        const rawBodyText = messagePayload.text.body; 
        const incomingPhone = messagePayload.from;
        
        console.log(`💬 Processing WhatsApp message from [${incomingPhone}]: "${rawBodyText}"`);

    
        const [city, metalType, price] = rawBodyText.split(',');

        if (!city || !metalType || !price) {
            return res.status(422).json({ error: "Parsing Failure. Format must follow: City, Metal, Price" });
        }

        const timestamp = new Date();
        const organizedPayload = {
            id: mockData.length + 1,
            city: city.trim(),
            metalPrice: parseFloat(price.trim()),
            metalType: metalType.trim(),
            date: timestamp.toLocaleDateString('en-GB'),
            time: timestamp.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) 
        };

        mockData.unshift(organizedPayload);
        console.log("✅ Successfully saved to mock database!");

        res.status(200).json({ status: "connected", referenceId: organizedPayload.id });
    } catch (err) {
        console.error("❌ Webhook error loop:", err);
        res.status(500).json({ error: "Internal compilation failure" });
    }
});

app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(` API System Running: Port ${PORT}`);
    console.log(`Main Data URL: http://localhost:${PORT}/`);
    console.log(` Webhook Endpoint: http://localhost:${PORT}/api/whatsapp-webhook`);
    console.log(`======================================================\n`);
});


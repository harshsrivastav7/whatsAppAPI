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

app.get('/', (req,res)=>{
    res.send(`
        <div style="font-family: sans-serif; text-align: center; padding: 50px; background: #0b0f19; color: #fff; min-height: 100vh;">
            <h1 style="color: #38bdf8;">⚡ Metal Rates</h1>
            <div style="margin-top: 20px;">
                <a href="/api/data" style="color: #fbbf24; text-decoration: none; margin: 0 15px;">📊 View Rates</a>
                <span style="color: #475569;">|</span>
                <span style="color: #34d399; margin: 0 15px;">📥 Webhook Endpoint Ready: /api/whatsapp-webhook</span>
            </div>
        </div>
        `);
});

app.get('/api/data', (req,res)=>{
    console.log("system ready");
    res.json(mockData);
});

app.post('/api/whatssappAPi', (req,res)=>{
    try{
        console.log("Fetching Data...");

        const messagePayload = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

        if(!messagePayload){
            return res.status(400).json({error:"Error, Please Check"});
        }

        const rawBodyText= messagePayload.text.body;
        const incomingPhone = messagePayload.from;
        
        console.log(`Processing WhatsApp messages from [${incomingPhone}]: "${rawBodyText}`);

        const [city, metalType,price,date,time] = rawBodyText.split(',');

        if(!city || !metalType || !price || !date || !time){
            return res.status(422).json({error:"Prasing Failure, Text must follow the format:City, Metal, Price, Date,Time"});
        }

        const timestamp = new Date();
        const organizedPalyload ={
            id:mockData.length+1,
            city:city.trim(),
            metalPrice:parseFloat(price.trim()),
            metalType:metalType.trim(),
            date:timestamp.toLocaleDateString('en-GB'),
            time:timestamp.toLocaleTimeString('en-GB',{hour:'2-digit', minute: '2-digit' })

        };
        mockData.unshift(organizedPalyload);
        console.log("Connection Succesfull!,");

        res.status(200).json({status:"connected", referenceId:organizedPalyload.id});
    } catch (err){
        console.error("",err);
        res.status(500).json({error:" "});
    }
});

app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(` API System Running: Port ${PORT}`);
    console.log(` Local testing endpoint: http://localhost:${PORT}/api/data`);
    console.log(`======================================================\n`);
});




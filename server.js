const express = require('express');

// Instance of express app
const app = express();

// Your middleware
app.use(function(req, res, next){
    console.log("🔥 Middleware called for:", req.method, req.path);
    console.log("Time:", new Date().toLocaleTimeString());
    next();
});

// Routes
app.get('/', (req, res) => {
    console.log("📍 Route handler executed");
    res.send("Hello Ka ho babu kaisan ba ?");
});

app.get('/gaon', (req, res) => {
    console.log("📍 Gaon route handler executed");
    res.send("Gaon jao babu");
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`🔗 Test it: http://localhost:${PORT}`);
});
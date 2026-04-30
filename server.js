const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const fetch = require("node-fetch");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.post("/chat", async (req, res) => {
    try {
        const userMessage = req.body.message;

        // validasi input
        if (!userMessage) {
            return res.json({
                reply: "Pesan tidak boleh kosong."
            });
        }


        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama-3.1-8b-instant",
                messages: [
                    {
                        role: "system",
                        content: "Kamu adalah dokter yang memberi saran medis ringan, jelas, dan mudah dipahami."
                    },
                    {
                        role: "user",
                        content: userMessage
                    }
                ]
            })
        });

        const data = await response.json();

        // debug biar kelihatan di CMD
        console.log("DEBUG RESPONSE:\n", JSON.stringify(data, null, 2));

        // handle error dari API
        if (data.error) {
            return res.json({
                reply: "Error dari AI: " + data.error.message
            });
        }

        // ambil isi jawaban dengan aman
        const reply = data?.choices?.[0]?.message?.content;

        if (!reply) {
            return res.json({
                reply: "Maaf, AI tidak memberikan jawaban. Coba lagi ya."
            });
        }

        res.json({
            reply: reply
        });

    } catch (err) {
        console.error("SERVER ERROR:", err);

        res.status(500).json({
            reply: "Server error, coba lagi nanti."
        });
    }
});

app.listen(3000, () => {
    console.log("Server jalan di http://localhost:3000");
});
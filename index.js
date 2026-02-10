require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const EMAIL = "rashi1427.be23@chitkara.edu.in";

/* ================== HELPERS ================== */

const fibonacci = (n) => {
  if (n < 0) return [];
  const res = [0, 1];
  for (let i = 2; i < n; i++) {
    res.push(res[i - 1] + res[i - 2]);
  }
  return res.slice(0, n);
};

const isPrime = (num) => {
  if (num <= 1) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const lcm = (a, b) => (a * b) / gcd(a, b);

/* ================== HEALTH API ================== */

app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

/* ================== BFHL API ================== */

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        message: "Only one key allowed"
      });
    }

    const key = keys[0];
    const value = body[key];
    let data;

    switch (key) {
      case "fibonacci":
        if (!Number.isInteger(value)) throw "Invalid Fibonacci input";
        data = fibonacci(value);
        break;

      case "prime":
        if (!Array.isArray(value)) throw "Invalid Prime input";
        data = value.filter(isPrime);
        break;

      case "lcm":
        if (!Array.isArray(value)) throw "Invalid LCM input";
        data = value.reduce((a, b) => lcm(a, b));
        break;

      case "hcf":
        if (!Array.isArray(value)) throw "Invalid HCF input";
        data = value.reduce((a, b) => gcd(a, b));
        break;

      case "AI":
  if (typeof value !== "string") throw "Invalid AI input";

  const geminiResponse = await axios.post(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      contents: [
        {
          role: "user",
          parts: [{ text: `Reply with only one word.\n${value}` }]

        }
      ]
    },
    {
      headers: {
        "Content-Type": "application/json"
      },
      params: {
        key: process.env.GEMINI_API_KEY
      }
    }
  );

  data =
    geminiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text
    || "No response from AI";

  break;


      default:
        return res.status(400).json({
          is_success: false,
          message: "Invalid key"
        });
    }

    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data
    });
  } catch (err) {
    res.status(500).json({
      is_success: false,
      message: err.toString()
    });
  }
});

/* ================== SERVER ================== */

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

import { GoogleGenAI } from "@google/genai";
import 'dotenv/config';
import express from "express";
import multer from "multer";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer();
const port = 3000;
const GEMINI_MODEL = 'gemini-2.5-flash';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files dari folder "starter"
app.use(express.static(path.join(__dirname, "starter")));

// Root route - serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, "starter", "index.html"));
});

// ========================
// POST /generate-text
// Endpoint untuk generate teks + opsional file/gambar
// ========================
app.post('/generate-text', upload.single('file'), async (req, res) => {
  try {
    const { prompt } = req.body;
    console.log("Prompt dari client:", prompt);

    if (!prompt) {
      return res.status(400).json({ message: "Prompt tidak boleh kosong" });
    }

    const contents = [prompt];

    if (req.file) {
      console.log("Menerima file:", req.file.originalname, "-", req.file.mimetype);
      contents.push({
        inlineData: {
          data: req.file.buffer.toString("base64"),
          mimeType: req.file.mimetype
        }
      });
    }

    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: contents,
    });

    res.json({ response: result.text });

  } catch (error) {
    console.error("Error Detail:", error);
    res.status(500).json({ message: error.message });
  }
});

// ========================
// POST /api/chat
// Endpoint untuk multi-turn conversation chatbot
// ========================
app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;

  try {
    if (!Array.isArray(conversation)) {
      throw new Error('Messages must be an array!');
    }

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }]
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.85,
        systemInstruction: `Kamu adalah asisten AI E-Learning bernama "EduBot" untuk platform E Learning TEST. 
Tugas kamu adalah membantu siswa belajar dengan cara yang menyenangkan, jelas, dan mudah dipahami.
Kamu bisa membantu menjelaskan materi pelajaran, menjawab pertanyaan akademik, memberikan contoh soal, dan membimbing proses belajar.
Selalu jawab dengan ramah, terstruktur, dan menggunakan bahasa Indonesia yang baik dan benar.
Jika pertanyaan di luar konteks pendidikan, tetap bantu dengan sopan namun arahkan kembali ke topik belajar.`,
      },
    });

    res.status(200).json({ result: response.text });

  } catch (e) {
    console.error("Chat error:", e);
    res.status(500).json({ error: e.message });
  }
});

app.listen(port, () => {
  console.log(`✅ E Learning TEST Server berjalan di http://localhost:${port}`);
});
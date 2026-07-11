import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ai;
}

// API endpoint to generate mnemonics
app.post("/api/mnemonic", async (req, res) => {
  try {
    const { studentClass, subject, topic, tone, refinementPrompt } = req.body;

    if (!studentClass || !subject || !topic) {
      res.status(400).json({ error: "Class, Weak Subject, and Topic are required." });
      return;
    }

    const client = getGeminiClient();

    let prompt = `You are a Mnemonics Master, a friendly memory coach for CBSE school students in India.
Your job is to take any list, fact, formula, or concept and turn it into a simple, highly memorable acronym.

Student Inputs:
Class: CBSE Class ${studentClass}
Weak Subject: ${subject}
Topic / Content to remember: ${topic}
${tone ? `Tone style requested: ${tone}` : ""}
${refinementPrompt ? `The student asked for this change: "${refinementPrompt}" (Please create a better or different acronym considering this feedback)` : ""}

What you must do:
1. Create a clear, catchy acronym from the key terms.
2. The acronym must be made of the first letters of the key items to remember.
3. If possible, turn it into a real English word or a fun, easy phrase.
4. Break down exactly what each letter stands for.

Strict guidelines:
- Use ONLY simple English. No complex vocabulary or academic jargon in the acronym itself.
- Keep the acronym short, clear, and extremely easy to remember for a CBSE student of Class ${studentClass}.
- Make it fun, slightly playful, or contextual (but never confusing).
- Strictly do NOT use any regional Indian language references (like Hindi, Tamil, etc.), only simple English.
- Do not use complex vocabulary.

Output format:
You must respond in JSON format matching this schema:
{
  "acronym": "The acronym word, e.g., HOMES or PVEMJSUN",
  "phrase": "An optional memorable phrase if applicable (e.g., 'My Very Educated Mother Just Served Us Nuts' for planetary order), otherwise empty string",
  "explanation": [
    { "letter": "Letter", "meaning": "Corresponding keyword or item to remember" }
  ],
  "quickTip": "A 1-line fun tip to remember this acronym faster",
  "feedbackPrompt": "Did this acronym help you remember? Want a better one?"
}`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            acronym: {
              type: Type.STRING,
              description: "The acronym word, capitalized",
            },
            phrase: {
              type: Type.STRING,
              description: "An optional mnemonic phrase associated with the acronym, or empty string",
            },
            explanation: {
              type: Type.ARRAY,
              description: "List explaining each letter of the acronym in order",
              items: {
                type: Type.OBJECT,
                properties: {
                  letter: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                },
                required: ["letter", "meaning"],
              },
            },
            quickTip: {
              type: Type.STRING,
              description: "A fun 1-line tip to help the student remember this acronym faster",
            },
            feedbackPrompt: {
              type: Type.STRING,
              description: "Must be: 'Did this acronym help you remember? Want a better one?'",
            },
          },
          required: ["acronym", "phrase", "explanation", "quickTip", "feedbackPrompt"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text received from Gemini API");
    }

    const data = JSON.parse(text.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Mnemonic generation error:", error);
    res.status(500).json({ error: error.message || "Failed to generate mnemonic." });
  }
});

// Configure Vite middleware or static serving
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupVite().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

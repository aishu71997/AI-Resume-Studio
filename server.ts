import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini client with proper telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy-key",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json());

// Helper function to check if API key is present
const hasApiKey = () => {
  return process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "dummy-key" && process.env.GEMINI_API_KEY.trim() !== "";
};

// Error response wrapper
const handleError = (res: express.Response, message: string, error: any) => {
  console.error(message, error);
  res.status(500).json({
    error: message,
    details: error instanceof Error ? error.message : String(error),
  });
};

/* ==========================================
   AI API ENDPOINTS
   ========================================== */

// 1. Generate Summary
app.post("/api/ai/summary", async (req, res) => {
  if (!hasApiKey()) {
    return res.json({
      summary: "I've analyzed your details. (Demo Mode: Set your GEMINI_API_KEY in Secrets is required for real-time generation). Dynamic professional summary: A result-driven specialist focused on building exceptional user experiences and scalable technical architectures."
    });
  }

  try {
    const { skills, experience, projects, targetRoles } = req.body;
    const prompt = `
Generate a powerful, professional summary (3-4 sentences, approx 60-80 words) for a resume using the following details:
- Skills: ${JSON.stringify(skills || [])}
- Experience: ${JSON.stringify(experience || [])}
- Projects: ${JSON.stringify(projects || [])}
- Target Roles: ${targetRoles || "Software Engineer / Architect"}

Focus on key business impact, technical depth, and specific outcomes. Do not use generic buzzwords. Produce a cohesive paragraph.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite executive resume writer who crafts highly compelling summaries.",
      }
    });

    res.json({ summary: response.text?.trim() });
  } catch (err) {
    handleError(res, "Failed to generate summary", err);
  }
});

// 2. Rewrite Bullet Points
app.post("/api/ai/rewrite", async (req, res) => {
  if (!hasApiKey()) {
    return res.json({
      rewritten: [
        "Architected an optimized rendering pipeline, reducing page load latency by 35% using React 19.",
        "Collaborated with cross-functional teams to integrate Supabase auth, streamlining checkout conversion by 12%."
      ]
    });
  }

  try {
    const { bullets, role, company } = req.body;
    const prompt = `
Translate these ordinary resume bullet points into high-impact, results-driven professional statements following the Google X-Y-Z formula (Accomplished [X] as measured by [Y] by doing [Z]):
- Bullets: ${JSON.stringify(bullets || [])}
- Role: ${role || "Engineer"}
- Company: ${company || "Tech Corp"}

Return your response in a valid JSON array format, where each rewritten statement is a string in the array.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "[]");
    res.json({ rewritten: parsed });
  } catch (err) {
    handleError(res, "Failed to rewrite bullet points", err);
  }
});

// 3. Improve Grammar
app.post("/api/ai/improve-grammar", async (req, res) => {
  if (!hasApiKey()) {
    return res.json({
      text: "Improved version of your text. Perfect grammar and active verbs applied.",
    });
  }

  try {
    const { text } = req.body;
    const prompt = `
Review and improve this professional resume text for perfect grammar, professional tone, active verb usage, and brevity:
"${text}"

Return only the improved text and nothing else. No preamble, no explanation.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ text: response.text?.trim() });
  } catch (err) {
    handleError(res, "Failed to improve grammar", err);
  }
});

// 4. ATS Score Resume
app.post("/api/ai/ats-score", async (req, res) => {
  if (!hasApiKey()) {
    return res.json({
      score: 74,
      feedback: [
        "Your resume lacks quantified business impact. Try to reference numerical targets or efficiency gains.",
        "Include more core keyword optimizations such as 'Vercel deployment' and 'Zod state validation' if matching NextJS roles."
      ],
      matchingKeywords: ["React", "TypeScript", "Tailwind CSS"],
      missingKeywords: ["Next.js Server Actions", "Supabase PostgreSQL", "Drizzle ORM"]
    });
  }

  try {
    const { resumeData, jobDescription } = req.body;
    const prompt = `
Analyze this resume data against the provided target job description. Provide:
1. An ATS Score (0 to 100)
2. Strategic feedback items (array of 3-4 constructive suggestions)
3. Matching keywords found in both
4. Missing critical keywords required for the job description that aren't in the resume.

Resume details:
${JSON.stringify(resumeData || {})}

Job Description details:
${jobDescription || "Generic Senior Full-Stack Engineer / Software Architect position."}

Return your response in a valid JSON object format matching this structure:
{
  "score": number,
  "feedback": [string],
  "matchingKeywords": [string],
  "missingKeywords": [string]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            feedback: { type: Type.ARRAY, items: { type: Type.STRING } },
            matchingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["score", "feedback", "matchingKeywords", "missingKeywords"],
        },
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    res.json(parsed);
  } catch (err) {
    handleError(res, "Failed to calculate ATS score", err);
  }
});

// 5. Tailor Resume
app.post("/api/ai/tailor", async (req, res) => {
  if (!hasApiKey()) {
    return res.json({
      tailoredSummary: "Tailored Professional Summary: Dynamic Senior Frontend Architect specializing in React 19, TypeScript, and high-performance server architectures. Proven track record of spearheading scalable state management and custom layout styling using Tailwind CSS.",
      recommendedBulletPoints: [
        "Optimized Next.js server routing to cut database request overhead by 22% using Supabase integrations.",
        "Authored custom Zod schema pipelines resulting in 100% type safety on input forms."
      ],
      suggestedSkills: ["React 19", "Next.js Server Actions", "TypeScript", "Tailwind CSS", "Zod Validation"]
    });
  }

  try {
    const { resumeData, jobDescription } = req.body;
    const prompt = `
Help tailor this resume to the specific job description. Provide:
1. A tailored professional summary optimized specifically for this role.
2. A list of 2 or 3 tailored result-driven bullet points reflecting skills wanted by the job.
3. List of suggested skills to append to their skills block.

Resume info:
${JSON.stringify(resumeData || {})}

Job description:
${jobDescription || ""}

Return a valid JSON object:
{
  "tailoredSummary": string,
  "recommendedBulletPoints": [string],
  "suggestedSkills": [string]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tailoredSummary: { type: Type.STRING },
            recommendedBulletPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["tailoredSummary", "recommendedBulletPoints", "suggestedSkills"],
        },
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    res.json(parsed);
  } catch (err) {
    handleError(res, "Failed to tailor resume", err);
  }
});

// 6. Generate Project Description
app.post("/api/ai/project-description", async (req, res) => {
  if (!hasApiKey()) {
    return res.json({
      description: "Designed and engineered an automated multi-step template generation platform utilizing React 19 and Tailwind CSS. Integrated robust client local storage configurations, achieving instantaneous mock portfolio rendering and live customizable previews."
    });
  }

  try {
    const { title, technologies } = req.body;
    const prompt = `
Create a compelling, impactful project description (2 sentences, approx 40 words) for a professional resume portfolio.
- Project Title: ${title || "SaaS Project"}
- Tech Stack used: ${technologies || "React, TypeScript"}

Use active, energetic verbs, focus on architectural choices or business value, and maintain an elite technical tone.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ description: response.text?.trim() });
  } catch (err) {
    handleError(res, "Failed to generate project description", err);
  }
});

// 7. Suggest Missing Skills
app.post("/api/ai/suggest-skills", async (req, res) => {
  if (!hasApiKey()) {
    return res.json({
      suggested: ["Zod Validation", "Responsive Design", "Vercel Deployment", "State Syncing", "API Security"]
    });
  }

  try {
    const { skills, experience, projects } = req.body;
    const prompt = `
Examine this partial resume portfolio layout:
- Current Skills: ${JSON.stringify(skills || [])}
- Experience: ${JSON.stringify(experience || [])}
- Projects: ${JSON.stringify(projects || [])}

Analyze what key tech skills or domain proficiencies might be missing or under-represented. Suggest exactly 5 highly relevant industry-standard skills to add.
Return as a valid JSON array of strings:
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "[]");
    res.json({ suggested: parsed });
  } catch (err) {
    handleError(res, "Failed to suggest missing skills", err);
  }
});

// 6. Parse Import (LinkedIn profile URL or PDF import raw text)
app.post("/api/ai/parse-import", async (req, res) => {
  const { type, payload } = req.body;

  if (!payload || payload.trim() === "") {
    return res.status(400).json({ error: "Payload content is required for processing." });
  }

  // Dynamic sandbox demo parser for offline setups
  if (!hasApiKey()) {
    console.log(`Demo Mode: Simulating parse-import for type: ${type}`);
    // Extract a name or potential domain from payload to customize
    let inferredName = "Sarah Jenkins";
    let inferredRole = "Senior Product Designer";
    let inferredCompany = "Figma";
    
    if (type === "linkedin") {
      // e.g. https://linkedin.com/in/sarah-jenkins-designer
      const match = payload.match(/linkedin\.com\/in\/([a-zA-Z0-9-]+)/i);
      if (match && match[1]) {
        inferredName = match[1]
          .split("-")
          .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
      }
    } else {
      // Look for names or common keywords in text
      if (payload.toLowerCase().includes("engineer") || payload.toLowerCase().includes("developer")) {
        inferredRole = "Lead Full-Stack Developer";
        inferredCompany = "Vercel";
      } else if (payload.toLowerCase().includes("manager") || payload.toLowerCase().includes("product")) {
        inferredRole = "Technical Product Manager";
        inferredCompany = "Atlassian";
      }
      
      const lines = payload.split("\n").map((l: string) => l.trim()).filter((l: string) => l.length > 0);
      if (lines.length > 0 && lines[0].length < 30) {
        inferredName = lines[0];
      }
    }

    const demoProfile = {
      fullName: inferredName,
      email: `${inferredName.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      phone: "+1 (555) 489-0219",
      links: type === "linkedin" ? payload : "github.com/imported-profile | linkedin.com/in/imported",
      summary: `Accomplished and growth-oriented ${inferredRole} with extensive hands-on expertise building scalable solutions at ${inferredCompany}. Proven track record of spearheading developer productivity and optimizing real-time user experiences.`,
      experience: [
        {
          id: "imported-exp-1",
          company: inferredCompany,
          role: inferredRole,
          duration: "2023 - Present",
          bullets: [
            `Spearheaded client-side optimization efforts at ${inferredCompany}, yielding a 28% increase in system responsiveness and interactive performance.`,
            "Collaborated seamlessly with cross-functional design and engineering units to launch core high-impact portal features.",
            "Mentored junior team members on design systems, modern layouts, and defensive typescript strategies."
          ]
        },
        {
          id: "imported-exp-2",
          company: "Accenture Digital",
          role: "Associate Engineer",
          duration: "2021 - 2023",
          bullets: [
            "Delivered premium responsive components using robust cloud interfaces and standard testing frameworks.",
            "Integrated state persistence micro-features using client caching policies, maximizing reliability on weak cellular links."
          ]
        }
      ],
      projects: [
        {
          id: "imported-proj-1",
          title: "System Micro-Scheduler",
          technologies: "TypeScript, Redis, Cloudflare Workers",
          description: "An isolated background queue orchestrator that safely routes high-volume user interactions without main-thread blockage."
        }
      ],
      skills: ["React", "TypeScript", "Tailwind CSS", "Node.js", "System Design", "Product Strategy", "API Integration"],
      certifications: ["Professional Cloud Architect", "Scrum Master Alliance"]
    };

    return res.json({ profile: demoProfile });
  }

  try {
    let prompt = "";
    if (type === "linkedin") {
      prompt = `
You have been provided a LinkedIn Profile request/URL: "${payload}".
Since you cannot browse LinkedIn directly in real-time, construct a highly coherent, professional persona matching the name, title keywords, or domain inferred from this URL/query.
Generate realistic high-impact professional information representing what an expert working in that domain would list on their profile.
Be accurate, polished, and use high-impact bullet formats. Ensure you follow industry-standard practices.
`;
    } else {
      prompt = `
Review and parse the following raw, manual resume/PDF text import:
---
${payload}
---
Extract all key professional details from the text. Map them strictly into the requested JSON schema.
If fields like fullName, email, or summary are missing, intelligently infer them or generate a matching, high-quality, professional summary based on the text contents.
Convert experience bullets to be highly impact-oriented and results-driven.
`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fullName: { type: Type.STRING },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
            links: { type: Type.STRING },
            summary: { type: Type.STRING },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  company: { type: Type.STRING },
                  role: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  bullets: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["company", "role", "duration", "bullets"]
              }
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  technologies: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["title", "technologies", "description"]
              }
            },
            skills: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            certifications: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["fullName", "email", "phone", "links", "summary", "experience", "projects", "skills", "certifications"]
        }
      }
    });

    const parsedProfile = JSON.parse(response.text?.trim() || "{}");
    
    // Inject unique ids for frontend stability
    if (parsedProfile.experience && Array.isArray(parsedProfile.experience)) {
      parsedProfile.experience = parsedProfile.experience.map((exp: any, index: number) => ({
        ...exp,
        id: `imported-exp-${Date.now()}-${index}`
      }));
    }
    if (parsedProfile.projects && Array.isArray(parsedProfile.projects)) {
      parsedProfile.projects = parsedProfile.projects.map((proj: any, index: number) => ({
        ...proj,
        id: `imported-proj-${Date.now()}-${index}`
      }));
    }

    res.json({ profile: parsedProfile });
  } catch (err) {
    handleError(res, "Failed to parse profile or text import", err);
  }
});

/* ==========================================
   VITE MIDDLEWARE SETUP
   ========================================== */

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode with static direct serving...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Resume Studio Server running on http://localhost:${PORT}`);
  });
}

startServer();

import { getGeminiResponse } from "../config/gemini.js";
import axios from "axios";
import * as cheerio from "cheerio";

export interface ExtractedJobData {
  jobTitle: string;
  company: string;
  location: string;
  jobDescription: string;
  requiredSkills: Array<{ name: string; level: string; category: string }>;
  niceToHaveSkills: Array<{ name: string; level: string }>;
  yearsOfExperience: number;
}

export class ExtractorAgent {
  async extractJobPosting(jobUrl: string): Promise<ExtractedJobData> {
    console.log("🔍 [Extractor Agent] Starting job posting extraction...");

    try {
      const html = await this.fetchJobPosting(jobUrl);
      const extraction = await this.parseWithGemini(html);

      console.log("✅ [Extractor Agent] Job posting extracted successfully");
      return extraction;
    } catch (error) {
      console.error("❌ [Extractor Agent] Error:", error);
      throw error;
    }
  }

  private async fetchJobPosting(url: string): Promise<string> {
    try {
      const response = await axios.get(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });
      return response.data;
    } catch {
      throw new Error(`Failed to fetch job posting from ${url}`);
    }
  }

  private async parseWithGemini(html: string): Promise<ExtractedJobData> {
    const $ = cheerio.load(html);
    const textContent = $("body").text().substring(0, 5000);

    const prompt = `Extract job posting information from this HTML content and return ONLY valid JSON (no markdown, no extra text):

${textContent}

Return this exact JSON structure and ONLY JSON, no markdown code blocks:
{
  "jobTitle": "string",
  "company": "string",
  "location": "string",
  "jobDescription": "string (500 chars max)",
  "requiredSkills": [{"name": "string", "level": "junior/mid/senior", "category": "frontend/backend/fullstack/devops/other"}],
  "niceToHaveSkills": [{"name": "string", "level": "string"}],
  "yearsOfExperience": 0
}`;

    const response = await getGeminiResponse(prompt);
    const cleanedText = response.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(cleanedText);
  }
}
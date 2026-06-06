import { getGeminiResponse } from "../config/gemini.js";

export interface MarketData {
  salaryRange: { min: number; max: number };
  marketPositioning: string;
  trends: string[];
  insights: string;
}

export class ResearchAgent {
  async researchMarket(
    jobTitle: string,
    location: string,
    skills: string[],
    yearsOfExperience: number
  ): Promise<MarketData> {
    console.log("🔬 [Research Agent] Researching market data...");

    try {
      const marketData = await this.synthesizeMarketData(
        jobTitle,
        location,
        skills,
        yearsOfExperience
      );

      console.log("✅ [Research Agent] Market research completed");
      return marketData;
    } catch (error) {
      console.error("❌ [Research Agent] Error:", error);
      throw error;
    }
  }

  private async synthesizeMarketData(
    jobTitle: string,
    location: string,
    skills: string[],
    yearsOfExperience: number
  ): Promise<MarketData> {
    const prompt = `You are a market research agent. Based on your knowledge about tech job markets, analyze this role and return ONLY valid JSON (no markdown):

Job Title: ${jobTitle}
Location: ${location}
Required Skills: ${skills.join(", ")}
Years of Experience: ${yearsOfExperience}

Provide realistic market data and return this exact JSON and ONLY JSON:
{
  "salaryRange": {"min": 0, "max": 0},
  "marketPositioning": "string (100 chars) - how this role is positioned",
  "trends": ["3-4 current market trends for this role"],
  "insights": "string (150 chars) - key market insight"
}

Use realistic numbers for Indian market (in INR Lakhs per year) if location is India, otherwise in USD thousands per year.`;

    const response = await getGeminiResponse(prompt);
    const cleanedText = response.replace(/```json\n?|\n?```/g, "").trim();
    const parsed = JSON.parse(cleanedText);

    return {
      salaryRange: parsed.salaryRange,
      marketPositioning: parsed.marketPositioning,
      trends: parsed.trends,
      insights: parsed.insights,
    };
  }
}
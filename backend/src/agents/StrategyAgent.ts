import { getGeminiResponse } from "../config/gemini.js";
import { SkillGapAnalysis } from "./SkillGapAgent.js";
import { MarketData } from "./ResearchAgent.js";

export interface Strategy {
  id: string;
  name: string;
  description: string;
  timeline: string;
  priority: "high" | "medium" | "low";
  actionItems: string[];
  pros: string[];
  cons: string[];
  estimatedOutcome: string;
}

export interface RefinedPlan {
  selectedStrategy: Strategy;
  learningPlan: string;
  applicationMaterials: {
    coverLetterTips: string;
    interviewTalkingPoints: string[];
  };
  negotiationStrategy: string;
}

export class StrategyAgent {
  async generateStrategies(
    jobTitle: string,
    skillGaps: SkillGapAnalysis,
    marketData: MarketData
  ): Promise<Strategy[]> {
    console.log("🎯 [Strategy Agent] Generating application strategies...");

    try {
      const strategies = await this.createStrategies(
        jobTitle,
        skillGaps,
        marketData
      );

      console.log("✅ [Strategy Agent] Strategies generated");
      return strategies;
    } catch (error) {
      console.error("❌ [Strategy Agent] Error:", error);
      throw error;
    }
  }

  private async createStrategies(
    jobTitle: string,
    skillGaps: SkillGapAnalysis,
    marketData: MarketData
  ): Promise<Strategy[]> {
    const prompt = `Generate 3 distinct application strategies for a job candidate. Return ONLY valid JSON array (no markdown):

Job Title: ${jobTitle}
Skill Match: ${skillGaps.matchPercentage}%
Missing Skills: ${skillGaps.missingSkills.join(", ")}
Market Info: ${marketData.marketPositioning}

Generate 3 different approaches and return this exact JSON array and ONLY JSON:
[
  {
    "id": "strategy-1",
    "name": "Strategy Name",
    "description": "What this approach is about",
    "timeline": "e.g., Apply now, Apply in 2 weeks, Long-term plan",
    "priority": "high",
    "actionItems": ["5-6 specific actions"],
    "pros": ["2-3 advantages"],
    "cons": ["2-3 disadvantages"],
    "estimatedOutcome": "What you can expect"
  },
  {
    "id": "strategy-2",
    "name": "Second Strategy Name",
    "description": "What this approach is about",
    "timeline": "timeline",
    "priority": "medium",
    "actionItems": ["actions"],
    "pros": ["pros"],
    "cons": ["cons"],
    "estimatedOutcome": "outcome"
  },
  {
    "id": "strategy-3",
    "name": "Third Strategy Name",
    "description": "What this approach is about",
    "timeline": "timeline",
    "priority": "low",
    "actionItems": ["actions"],
    "pros": ["pros"],
    "cons": ["cons"],
    "estimatedOutcome": "outcome"
  }
]`;

    const response = await getGeminiResponse(prompt);
    const cleanedText = response.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(cleanedText);
  }

  async refineStrategy(
    strategy: Strategy,
    jobTitle: string,
    skillGaps: SkillGapAnalysis
  ): Promise<RefinedPlan> {
    console.log(`🔧 [Strategy Agent] Refining strategy: ${strategy.name}...`);

    try {
      const refinedPlan = await this.createRefinedPlan(
        strategy,
        jobTitle,
        skillGaps
      );

      console.log("✅ [Strategy Agent] Strategy refined");
      return refinedPlan;
    } catch (error) {
      console.error("❌ [Strategy Agent] Error:", error);
      throw error;
    }
  }

  private async createRefinedPlan(
    strategy: Strategy,
    jobTitle: string,
    skillGaps: SkillGapAnalysis
  ): Promise<RefinedPlan> {
    const prompt = `You are a career coach. Create a detailed refined action plan for this job application strategy. Return ONLY valid JSON (no markdown):

Job Title: ${jobTitle}
Strategy: ${strategy.name}
Missing Skills: ${skillGaps.missingSkills.join(", ")}
Matched Skills: ${skillGaps.matchedSkills.join(", ")}

Return this exact JSON and ONLY JSON:
{
  "learningPlan": "Detailed day-by-day or week-by-week learning plan if applicable",
  "coverLetterTips": "3-4 specific tips for the cover letter to highlight your strengths",
  "interviewTalkingPoints": ["5-6 specific talking points to emphasize in interviews"],
  "negotiationStrategy": "Salary/offer negotiation advice based on the situation"
}`;

    const response = await getGeminiResponse(prompt);
    const cleanedText = response.replace(/```json\n?|\n?```/g, "").trim();
    const parsed = JSON.parse(cleanedText);

    return {
      selectedStrategy: strategy,
      learningPlan: parsed.learningPlan,
      applicationMaterials: {
        coverLetterTips: parsed.coverLetterTips,
        interviewTalkingPoints: parsed.interviewTalkingPoints,
      },
      negotiationStrategy: parsed.negotiationStrategy,
    };
  }
}
import { getGeminiResponse } from "../config/gemini.js";
import axios from "axios";

export interface SkillGapAnalysis {
  userSkills: string[];
  requiredSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  matchPercentage: number;
  analysis: string;
  recommendations: string[];
}

export class SkillGapAgent {
  async analyzeSkillGaps(
    userProfile: { username: string; skills: string[] },
    requiredSkills: Array<{ name: string; level: string }>
  ): Promise<SkillGapAnalysis> {
    console.log("📊 [Skill Gap Agent] Analyzing skill gaps...");

    try {
      const requiredSkillNames = requiredSkills.map((s) => s.name);
      const githubData = await this.fetchGitHubProfile(userProfile.username);
      const analysis = await this.analyzeWithGemini(
        userProfile.skills,
        requiredSkillNames,
        githubData
      );

      console.log("✅ [Skill Gap Agent] Skill gap analysis completed");
      return analysis;
    } catch (error) {
      console.error("❌ [Skill Gap Agent] Error:", error);
      throw error;
    }
  }

  private async fetchGitHubProfile(username: string): Promise<string> {
    try {
      const response = await axios.get(`https://api.github.com/users/${username}`, {
        headers: { Authorization: `token ${process.env.GITHUB_API_KEY}` },
      });
      return JSON.stringify(response.data);
    } catch {
      return "{}";
    }
  }

  private async analyzeWithGemini(
    userSkills: string[],
    requiredSkills: string[],
    githubData: string
  ): Promise<SkillGapAnalysis> {
    const prompt = `Analyze the skill gap between a developer and a job requirement. Return ONLY valid JSON (no markdown):

User Skills: ${userSkills.join(", ")}
Required Skills: ${requiredSkills.join(", ")}
GitHub Data: ${githubData.substring(0, 200)}

Return this exact JSON and ONLY JSON:
{
  "matchedSkills": ["skill names the user has"],
  "missingSkills": ["skill names the user is missing"],
  "matchPercentage": 0,
  "analysis": "string (200 chars max) - brief analysis",
  "recommendations": ["3-4 specific, actionable recommendations"]
}`;

    const response = await getGeminiResponse(prompt);
    const cleanedText = response.replace(/```json\n?|\n?```/g, "").trim();
    const parsed = JSON.parse(cleanedText);

    return {
      userSkills,
      requiredSkills,
      matchedSkills: parsed.matchedSkills,
      missingSkills: parsed.missingSkills,
      matchPercentage: parsed.matchPercentage,
      analysis: parsed.analysis,
      recommendations: parsed.recommendations,
    };
  }
}
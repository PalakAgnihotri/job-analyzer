import { ExtractorAgent } from "./ExtractorAgent.js";
import { SkillGapAgent } from "./SkillGapAgent.js";
import { ResearchAgent } from "./ResearchAgent.js";
import { StrategyAgent, RefinedPlan } from "./StrategyAgent.js";

export interface AnalysisResult {
  jobData: any;
  skillGaps: any;
  marketData: any;
  strategies: any[];
  selectedStrategy?: any;
  refinedPlan?: RefinedPlan;
}

export class OrchestratorAgent {
  private extractorAgent: ExtractorAgent;
  private skillGapAgent: SkillGapAgent;
  private researchAgent: ResearchAgent;
  private strategyAgent: StrategyAgent;

  constructor() {
    this.extractorAgent = new ExtractorAgent();
    this.skillGapAgent = new SkillGapAgent();
    this.researchAgent = new ResearchAgent();
    this.strategyAgent = new StrategyAgent();
  }

  async analyzeJobPosting(
    jobUrl: string,
    userProfile: { username: string; skills: string[] }
  ): Promise<AnalysisResult> {
    console.log("🤖 [Orchestrator] Starting full job analysis...\n");

    try {
      console.log("Step 1️⃣ : Extracting job posting...");
      const jobData = await this.extractorAgent.extractJobPosting(jobUrl);
      console.log(`✅ Extracted: ${jobData.jobTitle} at ${jobData.company}\n`);

      console.log("Step 2️⃣ : Analyzing skill gaps...");
      const skillGaps = await this.skillGapAgent.analyzeSkillGaps(
        userProfile,
        jobData.requiredSkills
      );
      console.log(
        `✅ Match: ${skillGaps.matchPercentage}% | Missing: ${skillGaps.missingSkills.length} skills\n`
      );

      console.log("Step 3️⃣ : Researching market data...");
      const marketData = await this.researchAgent.researchMarket(
        jobData.jobTitle,
        jobData.location,
        jobData.requiredSkills.map((s: any) => s.name),
        jobData.yearsOfExperience
      );
      console.log(
        `✅ Market Salary Range: ${marketData.salaryRange.min} - ${marketData.salaryRange.max}\n`
      );

      console.log("Step 4️⃣ : Generating application strategies...");
      const strategies = await this.strategyAgent.generateStrategies(
        jobData.jobTitle,
        skillGaps,
        marketData
      );
      console.log(`✅ Generated ${strategies.length} strategies\n`);

      console.log("🎉 [Orchestrator] Full analysis complete!\n");

      return { jobData, skillGaps, marketData, strategies };
    } catch (error) {
      console.error("❌ [Orchestrator] Analysis failed:", error);
      throw error;
    }
  }

  async refineStrategy(
    analysisResult: AnalysisResult,
    strategyId: string
  ): Promise<AnalysisResult> {
    console.log(`🔧 [Orchestrator] Refining strategy: ${strategyId}...\n`);

    try {
      const selectedStrategy = analysisResult.strategies.find(
        (s) => s.id === strategyId
      );

      if (!selectedStrategy) {
        throw new Error("Strategy not found");
      }

      const refinedPlan = await this.strategyAgent.refineStrategy(
        selectedStrategy,
        analysisResult.jobData.jobTitle,
        analysisResult.skillGaps
      );

      console.log("✅ [Orchestrator] Strategy refined\n");

      return {
        ...analysisResult,
        selectedStrategy,
        refinedPlan,
      };
    } catch (error) {
      console.error("❌ [Orchestrator] Refinement failed:", error);
      throw error;
    }
  }
}
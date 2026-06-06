import express, { Request, Response } from "express";
import mongoose from "mongoose";
import { OrchestratorAgent } from "../agents/OrchestratorAgent.js";
import { Analysis } from "../models/Analysis.js";

const router = express.Router();
const orchestrator = new OrchestratorAgent();

// In-Memory fallback database for when MongoDB is not running locally
const inMemoryDb = new Map<string, any>();

router.post("/analyze", async (req: Request, res: Response) => {
  try {
    const { jobUrl, userProfile } = req.body;

    if (!jobUrl || !userProfile) {
      return res.status(400).json({
        error: "Missing required fields: jobUrl, userProfile",
      });
    }

    const result = await orchestrator.analyzeJobPosting(jobUrl, userProfile);

    const dbData = {
      jobUrl,
      jobTitle: result.jobData.jobTitle,
      company: result.jobData.company,
      jobDescription: result.jobData.jobDescription,
      extractedSkills: {
        required: result.jobData.requiredSkills,
        nice_to_have: result.jobData.niceToHaveSkills,
      },
      skillGaps: {
        have: result.skillGaps.matchedSkills,
        missing: result.skillGaps.missingSkills,
        confidence: result.skillGaps.matchPercentage,
      },
      marketData: {
        salary_range: result.marketData.salaryRange,
        market_positioning: result.marketData.marketPositioning,
        trends: result.marketData.trends,
      },
      strategies: result.strategies,
      selectedStrategy: null,
      refinedPlan: null,
    };

    let id: string;
    if (mongoose.connection.readyState === 1) {
      const analysis = new Analysis(dbData);
      await analysis.save();
      id = (analysis._id as any).toString();
    } else {
      id = "mock-" + Date.now();
      inMemoryDb.set(id, { _id: id, ...dbData });
      console.log(`💾 Saved analysis ${id} to In-Memory fallback store.`);
    }

    res.json({
      id,
      jobData: result.jobData,
      skillGaps: result.skillGaps,
      marketData: result.marketData,
      strategies: result.strategies,
    });
  } catch (error: any) {
    console.error("Error in /analyze:", error);
    res.status(500).json({ error: error.message });
  }
});

router.post("/analyze/:id/refine", async (req: Request, res: Response) => {
  try {
    const { strategyId } = req.body;
    const analysisId = req.params.id;

    let analysis: any;
    if (mongoose.connection.readyState === 1) {
      analysis = await Analysis.findById(analysisId);
    } else {
      analysis = inMemoryDb.get(analysisId);
    }

    if (!analysis) {
      return res.status(404).json({ error: "Analysis not found" });
    }

    const analysisResult = {
      jobData: {
        jobTitle: analysis.jobTitle,
        company: analysis.company,
        requiredSkills: analysis.extractedSkills.required,
      },
      skillGaps: {
        matchedSkills: analysis.skillGaps.have,
        missingSkills: analysis.skillGaps.missing,
        matchPercentage: analysis.skillGaps.confidence,
      },
      marketData: {
        salaryRange: analysis.marketData.salary_range,
        marketPositioning: analysis.marketData.market_positioning,
        trends: analysis.marketData.trends,
      },
      strategies: analysis.strategies,
    };

    const refined = await orchestrator.refineStrategy(
      analysisResult as any,
      strategyId
    );

    if (mongoose.connection.readyState === 1) {
      analysis.selectedStrategy = strategyId;
      analysis.refinedPlan = JSON.stringify(refined.refinedPlan);
      await analysis.save();
    } else {
      analysis.selectedStrategy = strategyId;
      analysis.refinedPlan = JSON.stringify(refined.refinedPlan);
      inMemoryDb.set(analysisId, analysis);
      console.log(`💾 Saved strategy refinement for ${analysisId} to In-Memory store.`);
    }

    res.json({
      selectedStrategy: refined.selectedStrategy,
      refinedPlan: refined.refinedPlan,
    });
  } catch (error: any) {
    console.error("Error in /refine:", error);
    res.status(500).json({ error: error.message });
  }
});

router.get("/analyze/:id", async (req: Request, res: Response) => {
  try {
    let analysis: any;
    if (mongoose.connection.readyState === 1) {
      analysis = await Analysis.findById(req.params.id);
    } else {
      analysis = inMemoryDb.get(req.params.id);
    }

    if (!analysis) {
      return res.status(404).json({ error: "Analysis not found" });
    }

    let parsedRefinedPlan = null;
    if (analysis.refinedPlan) {
      try {
        parsedRefinedPlan = typeof analysis.refinedPlan === "string" 
          ? JSON.parse(analysis.refinedPlan) 
          : analysis.refinedPlan;
      } catch (e) {
        console.error("Error parsing refined plan:", e);
      }
    }

    res.json({
      id: analysis._id,
      jobTitle: analysis.jobTitle,
      company: analysis.company,
      extractedSkills: analysis.extractedSkills,
      skillGaps: analysis.skillGaps,
      marketData: analysis.marketData,
      strategies: analysis.strategies,
      selectedStrategy: analysis.selectedStrategy,
      refinedPlan: parsedRefinedPlan,
    });
  } catch (error: any) {
    console.error("Error in GET /analyze/:id:", error);
    res.status(500).json({ error: error.message });
  }
});

router.get("/health", (req: Request, res: Response) => {
  res.json({ status: "Backend is running! 🚀" });
});

export default router;

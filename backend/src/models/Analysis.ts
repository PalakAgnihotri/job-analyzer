import mongoose, { Schema, Document } from "mongoose";

export interface AnalysisDocument extends Document {
  jobUrl: string;
  jobTitle: string;
  company: string;
  jobDescription: string;
  extractedSkills: {
    required: Array<{ name: string; level: string }>;
    nice_to_have: Array<{ name: string; level: string }>;
  };
  skillGaps: {
    have: string[];
    missing: string[];
    confidence: number;
  };
  marketData: {
    salary_range: { min: number; max: number };
    market_positioning: string;
    trends: string[];
  };
  strategies: Array<{
    name: string;
    description: string;
    timeline: string;
    priority: "high" | "medium" | "low";
  }>;
  selectedStrategy: string | null;
  refinedPlan: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const analysisSchema = new Schema<AnalysisDocument>(
  {
    jobUrl: { type: String, required: true },
    jobTitle: String,
    company: String,
    jobDescription: String,
    extractedSkills: {
      required: [
        {
          name: String,
          level: String,
        },
      ],
      nice_to_have: [
        {
          name: String,
          level: String,
        },
      ],
    },
    skillGaps: {
      have: [String],
      missing: [String],
      confidence: Number,
    },
    marketData: {
      salary_range: {
        min: Number,
        max: Number,
      },
      market_positioning: String,
      trends: [String],
    },
    strategies: [
      {
        name: String,
        description: String,
        timeline: String,
        priority: String,
      },
    ],
    selectedStrategy: String,
    refinedPlan: String,
  },
  { timestamps: true }
);

export const Analysis = mongoose.model<AnalysisDocument>(
  "Analysis",
  analysisSchema
);

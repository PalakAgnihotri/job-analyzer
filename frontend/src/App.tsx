import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

interface Strategy {
  id: string;
  name: string;
  description: string;
  timeline: string;
  priority: string;
  actionItems: string[];
  pros?: string[];
  cons?: string[];
  estimatedOutcome?: string;
}

interface AnalysisResult {
  id: string;
  jobData: {
    jobTitle: string;
    company: string;
    location: string;
    jobDescription: string;
    requiredSkills: Array<{ name: string; level: string }>;
  };
  skillGaps: {
    matchedSkills: string[];
    missingSkills: string[];
    matchPercentage: number;
    recommendations: string[];
  };
  marketData: {
    salaryRange: { min: number; max: number };
    marketPositioning: string;
    trends: string[];
  };
  strategies: Strategy[];
}

function App() {
  const [step, setStep] = useState<'input' | 'loading' | 'results' | 'refinement'>('input');
  const [activeTab, setActiveTab] = useState<'details' | 'skills' | 'market' | 'strategies'>('details');
  const [jobUrl, setJobUrl] = useState('');
  const [username, setUsername] = useState('');
  const [userSkills, setUserSkills] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null);
  const [refinedPlan, setRefinedPlan] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Terminal Logs simulation
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [logIndex, setLogIndex] = useState(0);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const logsSequence = [
    "🤖 [Orchestrator] Initiating multi-agent pipeline...",
    "🔍 [Extractor Agent] Fetching job posting HTML content...",
    "🔍 [Extractor Agent] Loading DOM and cleaning headers...",
    "🧠 [Extractor Agent] Claude-Gemini Parser analyzing text structure...",
    "✅ [Extractor Agent] Extracted: Title, Company, Skills & Experience requirements.",
    "📊 [Skill Gap Agent] Pulling developer profile details...",
    "📊 [Skill Gap Agent] Requesting GitHub profile metadata...",
    "📊 [Skill Gap Agent] Running semantic analysis matching user skills against requirements...",
    "✅ [Skill Gap Agent] Calculated match index and gap recommendations.",
    "🔬 [Research Agent] Researching global & local market compensation models...",
    "🔬 [Research Agent] Querying salary datasets and indexing positions...",
    "✅ [Research Agent] Completed market salary and positioning estimates.",
    "🎯 [Strategy Agent] Generating tailored job application strategies...",
    "🎯 [Strategy Agent] Creating customized action items, pros, and cons...",
    "🚀 [Orchestrator] Multi-agent task successfully finished!"
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === 'loading' && logIndex < logsSequence.length) {
      interval = setInterval(() => {
        setTerminalLogs(prev => [...prev, logsSequence[logIndex]]);
        setLogIndex(prev => prev + 1);
      }, 900);
    }
    return () => clearInterval(interval);
  }, [step, logIndex]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTerminalLogs([]);
    setLogIndex(0);
    setStep('loading');

    try {
      const skillsArray = userSkills.split(',').map(s => s.trim()).filter(Boolean);

      const response = await axios.post(`${API_URL}/analyze`, {
        jobUrl,
        userProfile: {
          username,
          skills: skillsArray,
        },
      });

      // Ensure the terminal finish log is displayed before showing results
      setTimeout(() => {
        setAnalysis(response.data);
        setStep('results');
        setActiveTab('details');
      }, 3500);

    } catch (err: any) {
      setError(err.response?.data?.error || 'Error analyzing job posting. Please check your API keys and try again.');
      setStep('input');
    } finally {
      setLoading(false);
    }
  };

  const handleRefineStrategy = async (strategyId: string) => {
    if (!analysis) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/analyze/${analysis.id}/refine`, {
        strategyId,
      });

      setRefinedPlan(response.data.refinedPlan);
      setSelectedStrategy(strategyId);
      setStep('refinement');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error refining strategy');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep('input');
    setJobUrl('');
    setUsername('');
    setUserSkills('');
    setAnalysis(null);
    setSelectedStrategy(null);
    setRefinedPlan(null);
    setError('');
  };

  return (
    <div className="app">
      <div className="bg-glow-blob blob-1"></div>
      <div className="bg-glow-blob blob-2"></div>

      <header className="header">
        {/* <div className="header-badge">v2.0 Beta</div> */}
        <h1>🤖 Job Analyzer AI</h1>
        <p>Advanced Multi-Agent Intelligence for Personalized Career Strategies</p>
      </header>

      {step === 'input' && (
        <div className="container input-container">
          <div className="hero-text-section">
            <h2>Optimize Your Job Search in Seconds</h2>
            <p>Our autonomous agent network parses job postings, cross-references your GitHub profile, compares market rates, and designs customized application blueprints.</p>
            <div className="features-grid-mini">
              <div className="feature-item-mini">
                <span className="icon">🔍</span>
                <span><strong>cheerio</strong> web scrapers</span>
              </div>
              <div className="feature-item-mini">
                <span className="icon">⚡</span>
                <span><strong>Gemini 1.5 Flash</strong> processing</span>
              </div>
              <div className="feature-item-mini">
                <span className="icon">📈</span>
                <span>Real-time salary range lookup</span>
              </div>
            </div>
          </div>

          <div className="form-card">
            <h2>Analyze a Job Posting</h2>
            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleAnalyze}>
              <div className="form-group">
                <label>Job Posting URL *</label>
                <input
                  type="url"
                  value={jobUrl}
                  onChange={(e) => setJobUrl(e.target.value)}
                  placeholder="https://linkedin.com/jobs/view/..."
                  required
                />
              </div>

              <div className="form-group">
                <label>GitHub Username *</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. PalakAgnihotri"
                  required
                />
              </div>

              <div className="form-group">
                <label>Your Skills (comma-separated) *</label>
                <textarea
                  value={userSkills}
                  onChange={(e) => setUserSkills(e.target.value)}
                  placeholder="React, Node.js, TypeScript, MongoDB, Python, Docker..."
                  rows={3}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                Analyze Job Posting
              </button>
            </form>
          </div>
        </div>
      )}

      {step === 'loading' && (
        <div className="container loading-container">
          <div className="loading-card">
            <div className="spinner">
              <div className="inner-pulse"></div>
            </div>
            <h2>Autonomous Agents Working...</h2>
            <p>Our multi-agent system is currently processing your request:</p>

            <div className="terminal">
              <div className="terminal-header">
                <span className="dot dot-red"></span>
                <span className="dot dot-yellow"></span>
                <span className="dot dot-green"></span>
                <span className="terminal-title">agent-pipeline.log</span>
              </div>
              <div className="terminal-body">
                {terminalLogs.map((log, i) => (
                  <div key={i} className={`log-line ${log.startsWith('✅') ? 'success-log' : log.startsWith('❌') ? 'error-log' : ''}`}>
                    {log}
                  </div>
                ))}
                {logIndex < logsSequence.length && <div className="log-cursor">█</div>}
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 'results' && analysis && (
        <div className="container results-container">
          <div className="results-top-bar">
            <button className="btn-back" onClick={handleReset}>← New Analysis</button>
            <div className="summary-title">
              <h2>{analysis.jobData.jobTitle}</h2>
              <p>{analysis.jobData.company} — {analysis.jobData.location}</p>
            </div>
          </div>

          <div className="tabs-navigation">
            <button
              className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
              onClick={() => setActiveTab('details')}
            >
              📋 Job Overview
            </button>
            <button
              className={`tab-btn ${activeTab === 'skills' ? 'active' : ''}`}
              onClick={() => setActiveTab('skills')}
            >
              📊 Skill Analysis
            </button>
            <button
              className={`tab-btn ${activeTab === 'market' ? 'active' : ''}`}
              onClick={() => setActiveTab('market')}
            >
              💰 Market Insights
            </button>
            <button
              className={`tab-btn ${activeTab === 'strategies' ? 'active' : ''}`}
              onClick={() => setActiveTab('strategies')}
            >
              🎯 Strategies ({analysis.strategies.length})
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'details' && (
              <div className="tab-pane animate-fade-in">
                <div className="overview-pane">
                  <div className="overview-content">
                    <h3>About the Position</h3>
                    <p className="job-desc">{analysis.jobData.jobDescription || "No detailed job description was provided. The key requirements have been extracted successfully below."}</p>
                    <div className="meta-info-grid">
                      <div className="meta-box">
                        <span className="meta-label">Position</span>
                        <span className="meta-val">{analysis.jobData.jobTitle}</span>
                      </div>
                      <div className="meta-box">
                        <span className="meta-label">Company</span>
                        <span className="meta-val">{analysis.jobData.company}</span>
                      </div>
                      <div className="meta-box">
                        <span className="meta-label">Location</span>
                        <span className="meta-val">{analysis.jobData.location}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="tab-pane animate-fade-in">
                <div className="skills-pane">
                  <div className="skills-score-section">
                    <div className="percentage-circle">
                      {analysis.skillGaps.matchPercentage}%
                      <span className="circle-label">Match Score</span>
                    </div>
                    <div className="skills-insights">
                      <h3>Skills Overview</h3>
                      <p>Based on your input and public profile, you match {analysis.skillGaps.matchedSkills.length} of the key requirements. There are {analysis.skillGaps.missingSkills.length} critical skills recommended for development.</p>
                    </div>
                  </div>

                  <div className="skills-split-grid">
                    <div className="skills-box matched-skills-box">
                      <h4>Matched Skills ({analysis.skillGaps.matchedSkills.length})</h4>
                      <ul>
                        {analysis.skillGaps.matchedSkills.length > 0 ? (
                          analysis.skillGaps.matchedSkills.map((skill, i) => (
                            <li key={i}>✅ {skill}</li>
                          ))
                        ) : (
                          <li className="empty-li">No matching skills found. Try adding more skills.</li>
                        )}
                      </ul>
                    </div>

                    <div className="skills-box missing-skills-box">
                      <h4>Missing/Recommended Skills ({analysis.skillGaps.missingSkills.length})</h4>
                      <ul>
                        {analysis.skillGaps.missingSkills.length > 0 ? (
                          analysis.skillGaps.missingSkills.map((skill, i) => (
                            <li key={i}>⚠️ {skill}</li>
                          ))
                        ) : (
                          <li className="empty-li">Awesome! You have all the required skills for this job.</li>
                        )}
                      </ul>
                    </div>
                  </div>

                  {analysis.skillGaps.recommendations && analysis.skillGaps.recommendations.length > 0 && (
                    <div className="recommendations-box">
                      <h4>Actionable Recommendations</h4>
                      <ol>
                        {analysis.skillGaps.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'market' && (
              <div className="tab-pane animate-fade-in">
                <div className="market-pane">
                  <div className="salary-card">
                    <h3>Estimated Annual Salary Range</h3>
                    <div className="salary-range-display">
                      <span className="salary-val">{analysis.marketData.salaryRange.min.toLocaleString()}</span>
                      <span className="salary-sep">to</span>
                      <span className="salary-val">{analysis.marketData.salaryRange.max.toLocaleString()}</span>
                    </div>
                    <p className="market-note">Range calculated based on job level, location, and technologies compared to verified market aggregates.</p>
                  </div>

                  <div className="market-analysis-info">
                    <div className="info-block">
                      <h4>Market Positioning</h4>
                      <p>{analysis.marketData.marketPositioning}</p>
                    </div>
                    <div className="info-block">
                      <h4>Market Trends</h4>
                      <ul>
                        {analysis.marketData.trends.map((trend, i) => (
                          <li key={i}>⚡ {trend}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'strategies' && (
              <div className="tab-pane animate-fade-in">
                <div className="strategies-pane">
                  <p className="pane-intro">Select a strategy below to generate a detailed day-by-day learning, interview, and negotiation plan.</p>
                  <div className="strategies-grid">
                    {analysis.strategies.map((strategy) => (
                      <div key={strategy.id} className="strategy-card">
                        <div className="card-top">
                          <span className={`priority priority-${strategy.priority}`}>{strategy.priority.toUpperCase()} PRIORITY</span>
                          <h3>{strategy.name}</h3>
                        </div>
                        <p className="strategy-desc">{strategy.description}</p>
                        <div className="strategy-meta">
                          <p><strong>Timeline:</strong> {strategy.timeline}</p>
                        </div>
                        <div className="strategy-actions">
                          <h4>Key Action Items:</h4>
                          <ul>
                            {strategy.actionItems.slice(0, 4).map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <button
                          className="btn-primary"
                          onClick={() => handleRefineStrategy(strategy.id)}
                        >
                          Refine This Blueprint
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {step === 'refinement' && refinedPlan && (
        <div className="container refinement-container animate-fade-in">
          <div className="results-top-bar">
            <button className="btn-back" onClick={() => setStep('results')}>← Back to Results</button>
            <div className="summary-title">
              <h2>Action Blueprint</h2>
              <p>Tailored for: {selectedStrategy && analysis?.strategies.find(s => s.id === selectedStrategy)?.name}</p>
            </div>
          </div>

          <div className="refinement-card">
            <h2>✨ Refined Strategy & Learning Plan</h2>

            <div className="section">
              <h3>📚 Structured Learning Plan</h3>
              <div className="learning-plan-text">
                {refinedPlan.learningPlan.split('\n').map((para: string, i: number) => (
                  para.trim() && <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            <div className="section">
              <h3>💌 Cover Letter Focus & Adjustments</h3>
              <p className="cover-letter-tips">{refinedPlan.applicationMaterials.coverLetterTips}</p>
            </div>

            <div className="section">
              <h3>🎤 Key Interview Talking Points</h3>
              <ul className="talking-points-list">
                {refinedPlan.applicationMaterials.interviewTalkingPoints.map((point: string, i: number) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </div>

            <div className="section">
              <h3>💰 Offer Negotiation Strategy</h3>
              <p className="negotiation-text">{refinedPlan.negotiationStrategy}</p>
            </div>

            <div className="refinement-footer">
              <button className="btn-primary" onClick={handleReset}>Analyze Another Job</button>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        <p>Built by Palak Agnihotri</p>
      </footer>
    </div>
  );
}

export default App;

export type DecisionType = 'boundary' | 'edge' | 'noball' | 'runout' | 'lbw';

export interface AnalysisResult {
  decision: string;      // E.g., 'FOUR', 'EDGE DETECTED', 'NO BALL', 'RUN OUT'
  confidence: number;    // Confidence score (0 to 100)
  reasoning: string;     // Multi-sentence logical reasoning
  evidence: string[];    // Array of specific evidence points observed
}

export interface UmpireAnalysisResponse {
  success: boolean;
  result?: AnalysisResult;
  frames?: string[];     // Array of base64 images (data URIs) used for the analysis
  error?: string;
}

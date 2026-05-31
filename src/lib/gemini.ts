import { GoogleGenAI } from '@google/genai';
import { AnalysisResult } from '../types/analysis';

/**
 * Sends selected frame images (as base64) to Gemini 2.5 Flash for cricket decision analysis.
 */
export async function analyzeFrames(
  eventType: string,
  base64Frames: { data: string; mimeType: string }[]
): Promise<AnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not defined in the environment variables.');
  }

  console.log(`[GeminiService] Initializing analysis for Event Type: "${eventType}" with ${base64Frames.length} frames.`);

  // Initialize the unified Google Gen AI SDK
  const ai = new GoogleGenAI({ apiKey });

  // Generate granular cricket rules-based directives depending on selected umpire check
  let eventSpecificInstructions = '';

  if (eventType.toLowerCase().includes('edge')) {
    eventSpecificInstructions = `
CRITICAL DIRECTIVE FOR EDGE DETECTION (ULTRA-EDGE / SNICKO):
1. Scan the sequential video frames to locate the "Ultra-Edge" or "Snickometer" graphic overlay (typically an audio frequency graph showing sound/frequency signals at the side or bottom of the screen).
2. Examine the waveform line frame-by-frame:
   - Identify the exact frame/moment the ball passes adjacent to the bat's edge.
   - Inspect the waveform graph at that exact frame to see if a sharp, vertical, high-frequency spike/deviation is present.
   - If there is a distinct, sharp spike in the graph at the moment of passing, return decision: "EDGE DETECTED" (which signifies OUT).
   - If the waveform line remains completely flat, showing only horizontal baseline noise with no distinct sharp spike as the ball passes the bat, return decision: "NO EDGE" (which signifies NOT OUT).
3. In your "reasoning" and "evidence" lists, explicitly describe the status of the Ultra-Edge graphic (e.g., "Sharp frequency spike observed on the Snickometer graph synchronized with ball crossing bat edge").
`;
  } else if (eventType.toLowerCase().includes('boundary')) {
    eventSpecificInstructions = `
CRITICAL DIRECTIVE FOR BOUNDARY CHECKS:
1. Track the trajectory of the ball and locate the boundary rope/cushion.
2. Analyze if the ball touches or crosses the boundary cushion, or if a fielder in contact with the boundary rope makes contact with the ball.
3. Apply boundary rules:
   - If the ball touches or crosses the boundary rope after hitting the ground, return decision: "FOUR".
   - If the ball crosses the boundary rope on the full (without bouncing), return decision: "SIX".
   - If the ball is cleanly fielded and saved inside the rope without the ball or fielder touching the boundary cushion, return decision: "NOT A BOUNDARY".
`;
  } else if (eventType.toLowerCase().includes('no ball')) {
    eventSpecificInstructions = `
CRITICAL DIRECTIVE FOR NO BALL (CREASE) CHECK:
1. Locate the white popping crease (crease line) and the bowler's front foot landing area.
2. Track the landing of the bowler's front foot:
   - Check if any part of the front foot is grounded behind the popping crease line (or if the heel is raised but part of the foot is landing behind the line).
   - If the front foot oversteps completely, landing with no part of the foot behind the popping crease line, return decision: "NO BALL".
   - If a part of the front foot is safely behind the crease line on landing, return decision: "LEGAL DELIVERY".
`;
  } else if (eventType.toLowerCase().includes('run out')) {
    eventSpecificInstructions = `
CRITICAL DIRECTIVE FOR RUN OUT DETECTION:
1. Focus on the wickets (stumps) and the batsman's popping crease.
2. Frame-by-frame synchronization is crucial:
   - Identify the exact frame where the bails are dislodged (completely separated from the stumps or lighting up).
   - At that exact frame, check the position of the batsman's bat or body relative to the popping crease line.
   - Verify if the bat or any part of the batsman's body is grounded inside (behind) the popping crease line.
   - If the batsman's bat/body is not grounded behind the line at the moment the bails break, return decision: "RUN OUT".
   - If the bat/body is safely grounded behind the line before or at the moment the bails break, return decision: "NOT OUT".
`;
  } else if (eventType.toLowerCase().includes('lbw')) {
    eventSpecificInstructions = `
CRITICAL DIRECTIVE FOR LEG BEFORE WICKET (LBW) CHECKS:
1. Analyze the sequential video frames to inspect the ball-tracking (Hawkeye/Virtual Eye) telemetry visualization or live bowling footage.
2. Systematically evaluate the three standard MCC LBW criteria:
   - Pitching: Identify where the ball pitched relative to the wickets. (Options: "In Line", "Outside Off", or "Outside Leg"). If the ball pitched "Outside Leg", the batsman is NOT OUT.
   - Impact: Identify where the ball struck the batsman's pad/body relative to the wickets. (Options: "In Line" or "Outside Off"). If the impact is "Outside Off" and the batsman made a genuine attempt to play a stroke, they are NOT OUT.
   - Wickets Projection: Analyze the projected path of the ball towards the stumps. (Options: "Wickets Hitting" or "Wickets Missing"). If the projected ball misses the stumps, they are NOT OUT.
3. Apply umpire rulings:
   - If pitching is "In Line" (or "Outside Off" on impact without shot attempt), impact is "In Line", and projection is "Wickets Hitting", return decision: "OUT (LBW)".
   - If any criterion fails (e.g. pitched outside leg, impact outside off with shot, or wickets missing), return decision: "NOT OUT".
4. In your "reasoning" and "evidence" lists, clearly specify the status of all three criteria (Pitching, Impact, and Wickets Projection).
`;
  }

  const systemInstruction = `You are an elite international cricket third umpire.

You are given sequential frames extracted from a cricket video.

Analyze the movement and cricket context across all frames.

Event Type:
${eventType}

${eventSpecificInstructions}

Apply cricket rules and determine the most likely decision.

Return ONLY valid JSON.

{
  "decision": "",
  "confidence": 0,
  "reasoning": "",
  "evidence": [
    "",
    "",
    ""
  ]
}

Possible outputs:

Boundary Check:
- FOUR
- SIX
- NOT A BOUNDARY

Edge Detection:
- EDGE DETECTED
- NO EDGE

No Ball Detection:
- NO BALL
- LEGAL DELIVERY

Run Out Detection:
- RUN OUT
- NOT OUT

LBW Check:
- OUT (LBW)
- NOT OUT
`;

  // Build the content payload containing the instructions and all frames
  const contents = [
    systemInstruction,
    ...base64Frames.map(frame => ({
      inlineData: {
        data: frame.data,
        mimeType: frame.mimeType
      }
    }))
  ];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error('Received empty response from Gemini model.');
    }

    console.log('[GeminiService] Received raw response from model:', responseText);

    // Safely parse JSON
    const parsedResult = JSON.parse(responseText);

    // Validate structure and map if fields are missing
    const decision = String(parsedResult.decision || 'UNKNOWN').toUpperCase();
    const confidence = Math.min(100, Math.max(0, Number(parsedResult.confidence || 50)));
    const reasoning = String(parsedResult.reasoning || 'No analysis details provided.');
    const evidence = Array.isArray(parsedResult.evidence) 
      ? parsedResult.evidence.map(String) 
      : ['No bulleted evidence points returned.'];

    return {
      decision,
      confidence,
      reasoning,
      evidence
    };
  } catch (error) {
    console.error('[GeminiService] Analysis failed:', error);
    throw new Error(`Gemini Vision analysis failed: ${(error as Error).message}`);
  }
}

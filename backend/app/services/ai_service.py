import os
import json
import logging
from typing import Dict, Any, List
from app.core.config import settings
from app.schemas.analysis import AIRecommendationsResponse, RecommendationItem

logger = logging.getLogger("paceguard.ai")

SYSTEM_INSTRUCTION = """You are a cricket bowling biomechanics coaching assistant for PaceGuard.
Explain the provided bowling analysis results using simple, clear and professional English.
Generate practical coaching suggestions based only on the supplied measurements and movement flags.
Do not invent measurements, injuries, medical conditions or scientific references.
Do not diagnose injuries or prescribe treatment.
If the data is unreliable, explain the limitations and recommend recording a better video.
If the bowler reports pain or an existing injury, recommend appropriate assessment by a qualified sports healthcare professional.
Clearly distinguish observed movements from possible concerns.
Return your response ONLY as valid JSON matching the requested structure."""

def generate_fallback_recommendations(analysis_data: Dict[str, Any]) -> AIRecommendationsResponse:
    """Generates structured sports coaching recommendations when Gemini API is unavailable or unconfigured."""
    score = analysis_data.get("overall_screening_score", 85)
    indicators = analysis_data.get("risk_indicators", [])
    
    movements_to_review = []
    priorities: List[RecommendationItem] = []
    
    for ind in indicators:
        lvl = ind.get("concern_level", "low")
        reg_title = ind.get("region_title", "Body Alignment")
        metric = ind.get("observed_metric", "")
        tip = ind.get("coaching_tip", "")
        
        if lvl in ["high", "moderate"]:
            movements_to_review.append(f"{reg_title}: {metric} ({ind.get('measured_value')})")
            prio = "High" if lvl == "high" else "Medium"
            priorities.append(RecommendationItem(
                title=f"Improve {reg_title}",
                priority=prio,
                category="Technique",
                description=ind.get("explanation", "") + " " + tip,
                drill_suggestion="Perform walk-through delivery drills focused on upright posture and steady foot planting."
            ))
            
    if not priorities:
        priorities.append(RecommendationItem(
            title="Maintain Delivery Rhythm",
            priority="Low",
            category="Technique",
            description="Your bowling action demonstrates balanced joint alignment and controlled brace through the delivery crease.",
            drill_suggestion="Continue regular bowling volume with structured warm-ups and post-session recovery."
        ))

    next_steps = [
        "Review your video key frames with your bowling coach.",
        "Include 10 minutes of single-leg balance and core stability exercises in your warm-up.",
        "Gradually build bowling workload rather than bowling at full intensity immediately.",
        "Record regular side-view videos to monitor biomechanical consistency."
    ]

    return AIRecommendationsResponse(
        analysis_id=analysis_data.get("analysis_id", ""),
        source="fallback",
        summary=f"Analysis completed with a screening score of {score}/100. Movement patterns were evaluated across landing, delivery release, and follow-through.",
        movements_to_review=movements_to_review if movements_to_review else ["All tracked movement patterns remain within standard ranges."],
        coaching_priorities=priorities,
        next_steps=next_steps,
        consult_advice="If you experience discomfort, tenderness or lingering stiffness in your lower back or bowling shoulder, consult a qualified sports physiotherapist.",
        recording_improvements="For future recordings, ensure the camera is tripod-mounted at waist height 8-10 metres away on the crease side."
    )

def generate_ai_recommendations(analysis_data: Dict[str, Any]) -> AIRecommendationsResponse:
    """Calls Google GenAI SDK (Gemini) with structured JSON output, falling back gracefully."""
    api_key = settings.GEMINI_API_KEY
    if not api_key:
        logger.info("No GEMINI_API_KEY set; using high-grade rule-based coaching engine.")
        return generate_fallback_recommendations(analysis_data)
        
    try:
        from google import genai
        from google.genai import types
        
        client = genai.Client(api_key=api_key)
        
        prompt = f"""
Analyze the following cricket bowling biomechanics data:
Bowler Name: {analysis_data.get('bowler_name', 'Bowler')}
Bowling Arm: {analysis_data.get('bowling_arm', 'Right')}
Camera Angle: {analysis_data.get('camera_angle', 'Side View')}
Screening Score: {analysis_data.get('overall_screening_score')}/100 ({analysis_data.get('overall_concern_level')})
Key Measurements: {json.dumps(analysis_data.get('key_measurements', []))}
Risk Indicators: {json.dumps(analysis_data.get('risk_indicators', []))}

Return a JSON object with:
- summary (string: 2-3 sentences in simple English)
- movements_to_review (array of strings)
- coaching_priorities (array of objects with: title, priority ['High'|'Medium'|'Low'], category, description, drill_suggestion)
- next_steps (array of strings)
- consult_advice (string)
- recording_improvements (string)
"""

        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                response_mime_type="application/json",
                temperature=0.3
            )
        )
        
        parsed = json.loads(response.text)
        return AIRecommendationsResponse(
            analysis_id=analysis_data.get("analysis_id", ""),
            source="gemini",
            summary=parsed.get("summary", ""),
            movements_to_review=parsed.get("movements_to_review", []),
            coaching_priorities=[RecommendationItem(**item) for item in parsed.get("coaching_priorities", [])],
            next_steps=parsed.get("next_steps", []),
            consult_advice=parsed.get("consult_advice", "Consult your team coach or healthcare specialist if pain persists."),
            recording_improvements=parsed.get("recording_improvements", "")
        )
    except Exception as e:
        logger.warning(f"Gemini API request failed ({e}); switching to fallback recommendations.")
        return generate_fallback_recommendations(analysis_data)

def answer_ai_question(analysis_data: Dict[str, Any], question: str) -> Dict[str, str]:
    """Answers contextual user questions about their bowling analysis."""
    api_key = settings.GEMINI_API_KEY
    if not api_key:
        # High quality context-aware rule-based answers
        q_lower = question.lower()
        if "knee" in q_lower:
            ans = "Your knee was analyzed at Front Foot Contact (landing). A firm brace allows energy to transfer smoothly into the ball. If bent excessively (<140°), impact forces travel into the lumbar spine."
        elif "back" in q_lower or "spine" in q_lower or "trunk" in q_lower:
            ans = "Trunk lean was evaluated during ball release. Excessive sideways tilt places uneven compression on the lower vertebrae. Keeping a tall, aligned posture protects your back."
        elif "coach" in q_lower:
            ans = "Show your coach the front knee angle and trunk tilt angles from your report. Ask them to verify if your run-up alignment matches your delivery stride."
        elif "record" in q_lower or "video" in q_lower:
            ans = "Place your camera at waist height about 8-10 metres directly side-on to the bowling crease, ensuring the bowler's entire body from head to toe is visible throughout the approach."
        else:
            ans = f"Based on your analysis (Score: {analysis_data.get('overall_screening_score')}/100), prioritize keeping your upper body upright and landing smoothly on the crease. Discuss these key frames with your coach."
            
        return {"question": question, "answer": ans, "source": "local"}

    try:
        from google import genai
        from google.genai import types
        client = genai.Client(api_key=api_key)
        
        context = f"""
Bowler Data: {json.dumps(analysis_data.get('risk_indicators', []))}
Score: {analysis_data.get('overall_screening_score')}/100
User Question: {question}
Answer in 2-4 sentences of simple, encouraging, non-medical English.
"""
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=context,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.4
            )
        )
        return {"question": question, "answer": response.text.strip(), "source": "gemini"}
    except Exception as e:
        return {"question": question, "answer": "Focus on smooth run-up momentum and a steady landing. Share your analysis report with your coach.", "source": "local"}

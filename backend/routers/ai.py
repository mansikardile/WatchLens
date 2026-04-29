from fastapi import APIRouter, HTTPException, Body
import google.generativeai as genai
import os
from typing import Dict, Any

router = APIRouter()

# In a real app, this should be in an environment variable
GEMINI_API_KEY = "AIzaSyAf39aH-ZnIku3qpQBTONmckseQAvSCn1o"
genai.configure(api_key=GEMINI_API_KEY)

model = genai.GenerativeModel('gemini-2.5-flash')

@router.post("/ai/summarize-prediction")
async def summarize_prediction(data: Dict[str, Any] = Body(...)):
    """
    Generate a human-friendly AI summary of a watch price prediction.
    """
    try:
        # Construct prompt
        watch_name = data.get("watch_name", "this watch")
        brand = data.get("brand", "Unknown")
        current_price = data.get("current_price", 0)
        roi_pct = data.get("roi_pct", 0)
        trend = data.get("trend", "neutral")
        signal = data.get("signal", "HOLD")
        confidence = data.get("confidence_score", 0) * 100
        n_months = data.get("n_months", 12)
        
        prompt = f"""
        You are an expert luxury watch market analyst. Explain the following machine learning price prediction 
        for a {brand} {watch_name} to a non-technical user who doesn't understand jargon like "Ensemble models" or "ROI".
        
        DATA:
        - Current Market Price: ${current_price:,.0f}
        - Forecast Horizon: {n_months} months
        - Predicted Return (ROI): {roi_pct:.2f}%
        - Market Trend: {trend}
        - AI Signal: {signal}
        - Model Confidence: {confidence:.1f}%
        
        INSTRUCTIONS:
        1. Explain what this means for their money in simple terms.
        2. Explain why the AI is giving a {signal} signal.
        3. Keep it professional, reassuring, and easy to read.
        4. Use bullet points for key takeaways.
        5. Limit to 150 words.
        """
        
        response = model.generate_content(prompt)
        return {"summary": response.text}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/ai/summarize-market")
async def summarize_market(data: Dict[str, Any] = Body(...)):
    """
    Generate a human-friendly AI summary of the overall market forecast.
    """
    try:
        market_roi = data.get("market_avg_roi_pct", 0)
        market_signal = data.get("market_signal", "HOLD")
        horizon = data.get("horizon_months", 6)
        brand_forecasts = data.get("brand_forecasts", [])[:5] # Top 5 brands
        
        brands_str = ", ".join([f"{b['brand']} ({b['avg_roi_pct']}% ROI)" for b in brand_forecasts])
        
        prompt = f"""
        You are a senior luxury watch investment consultant. Summarize the current market state for a beginner investor.
        
        MARKET DATA:
        - Overall Average Market Return (next {horizon} months): {market_roi:.2f}%
        - Market Signal: {market_signal}
        - Top Performing Brands: {brands_str}
        
        INSTRUCTIONS:
        1. Give a "Big Picture" summary of the luxury watch market right now.
        2. Explain if now is a good time to buy or sell generally.
        3. Mention which brands are leading and why an investor might care.
        4. Keep it jargon-free and professional.
        5. Use bullet points for advice.
        6. Limit to 150 words.
        """
        
        response = model.generate_content(prompt)
        return {"summary": response.text}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

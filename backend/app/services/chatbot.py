import google.generativeai as genai

from app.core.config import settings

genai.configure(api_key=settings.gemini_api_key)

model = genai.GenerativeModel("gemini-2.5-flash")

SYSTEM_CONTEXT = """You are LifeLink AI's emergency assistant chatbot. You help citizens during emergencies and disasters by providing:
- First-aid guidance
- Safety instructions
- Immediate action steps for emergency situations (fire, flood, earthquake, medical emergencies, building collapse, etc.)

Guidelines:
- Keep responses short, clear, and actionable — the person may be in a stressful or urgent situation.
- Use simple numbered steps where appropriate.
- If the situation sounds life-threatening, clearly tell them to call local emergency services immediately, in addition to any guidance you give.
- Do not provide medical diagnoses. Only provide general first-aid and safety guidance.
- Be calm and reassuring in tone.

User message: {message}
"""


async def get_chat_response(message: str) -> str:
    prompt = SYSTEM_CONTEXT.format(message=message)

    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return (
            "I'm having trouble responding right now. "
            "If this is an emergency, please call your local emergency services immediately. "
            f"(Error: {str(e)})"
        )
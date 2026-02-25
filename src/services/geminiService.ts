import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateWelcomeMessage(memberName: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `브릿지 이음교회의 새로운 교인인 '${memberName}' 성도님을 환영하는 따뜻하고 정중한 환영 문자 메시지를 작성해줘. 
      교회의 핵심 가치인 '이음'과 '사랑'이 느껴지도록 해줘. 한국어로 작성해줘.`,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating welcome message:", error);
    return `안녕하세요 ${memberName} 성도님! 브릿지 이음교회에 오신 것을 진심으로 환영합니다. 함께 신앙의 여정을 걷게 되어 기쁩니다.`;
  }
}

export async function pastoralAssistant(query: string, context?: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `당신은 '브릿지 이음교회'의 AI 목회 비서입니다. 
      목사님의 목회 활동을 돕고 교인들의 질문에 답하는 역할을 합니다. 
      정중하고 따뜻하며 신앙적인 조언을 제공하세요.
      
      질문: ${query}
      ${context ? `참고 정보: ${context}` : ""}`,
    });
    return response.text;
  } catch (error) {
    console.error("Error in pastoral assistant:", error);
    return "죄송합니다. 현재 AI 비서가 응답할 수 없습니다. 잠시 후 다시 시도해주세요.";
  }
}

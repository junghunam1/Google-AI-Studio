import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateSummary = async (content: string): Promise<string> => {
  if (!content.trim()) {
    return "내용이 너무 짧아 요약할 수 없습니다.";
  }
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `다음 텍스트를 간결한 한 문단으로 요약해 주세요(한국어로):\n\n---\n\n${content}`,
        config: {
            temperature: 0.2,
            topP: 0.9,
        }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating summary:", error);
    return "요약을 생성할 수 없습니다.";
  }
};

export const generateArticleDraft = async (title: string): Promise<string> => {
    if (!title.trim()) {
        return "";
    }
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `"${title}"라는 제목의 지식 베이스 아티클 초안을 작성해 주세요. 어조는 유익하고 명확해야 합니다. 적절한 경우 머리글과 목록을 포함하여 마크다운으로 서식을 지정해 주세요. 내용은 한국어로 작성해주세요.`,
            config: {
                temperature: 0.7,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error generating article draft:", error);
        return `"${title}"에 대한 초안을 생성하지 못했습니다.`;
    }
};

export const askQuestion = async (question: string, context: string): Promise<string> => {
    if (!question.trim()) {
        return "질문을 입력해주세요.";
    }

    const prompt = `당신은 팀의 지식 베이스 내용을 기반으로 질문에 답변하는 AI 어시스턴트입니다.
    
    아래에 제공된 "지식 베이스" 정보만을 사용하여 사용자의 "질문"에 대해 명확하고 간결하게 한국어로 답변해주세요.
    만약 지식 베이스에 답변에 필요한 정보가 없다면, "죄송하지만, 제공된 정보 내에서는 답변을 찾을 수 없습니다."라고 솔직하게 답변하세요. 추측해서 답변하지 마세요.
    
    ---
    지식 베이스:
    ${context || '제공된 정보 없음'}
    ---
    
    질문: ${question}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.2, // 컨텍스트 기반 답변을 위해 온도를 낮춤
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error asking question:", error);
        return "답변을 생성하는 중에 오류가 발생했습니다.";
    }
};

export const processAndStoreDocument = async (content: string, fileName: string): Promise<string> => {
    if (content.trim().length < 20) {
      return `"${fileName}" 파일의 내용이 너무 짧아 처리할 수 없습니다.`;
    }
    try {
      const prompt = `다음은 "${fileName}" 파일의 내용입니다. 이 문서의 핵심 내용을 추출하고 간결하게 요약하여, 나중에 팀원들이 쉽게 검색하고 이해할 수 있도록 지식 베이스 형식으로 정리해주세요. 결과는 한국어로 작성해주세요.\n\n---\n\n${content}`;
      
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
              temperature: 0.5,
          }
      });
      
      return response.text;
    } catch (error) {
      console.error(`Error processing document ${fileName}:`, error);
      return `"${fileName}" 파일 처리 중 오류가 발생했습니다.`;
    }
  };

import { GoogleGenAI, Type } from "@google/genai";
import { Keyword, InventionIdea, GradeLevel } from "./types";

const getGradeContext = (grade: GradeLevel) => {
  switch (grade) {
    case 'ELEMENTARY_LOW': return '초등학교 저학년 수준. 일상에서 겪는 아주 구체적이고 작은 불편함을 해결하는 직관적인 아이디어. 종이, 플라스틱 병 등으로 프로토타입 제작이 가능해야 함.';
    case 'ELEMENTARY_HIGH': return '초등학교 고학년 수준. 간단한 기계적 구조(지렛대, 도르래 등)나 전동 장치를 활용할 수 있는 수준의 실용적 아이디어.';
    case 'MIDDLE': return '중학생 수준. 생활 과학 원리를 적용하고 사회적 소수자나 환경 문제를 해결하려는 의지가 담긴 체계적인 아이디어.';
    case 'HIGH': return '고등학생 수준. 기술적 완성도가 높고, IT 기술이나 센서 융합이 가능하며 특허적 가치가 있는 혁신적인 발명품.';
    default: return '';
  }
};

export const geminiService = {
  async generateKeywords(selectedCategories: string[], grade: GradeLevel, customTopic?: string): Promise<Keyword[]> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const context = getGradeContext(grade);
    let categoryText = selectedCategories.length > 0 ? `카테고리(${selectedCategories.join(', ')})` : '';
    let customText = customTopic ? `사용자 관심 주제('${customTopic}')` : '';
    
    const prompt = `당신은 세계적인 발명가이자 발명 대회 심사위원입니다. ${categoryText} ${customText ? '및 ' + customText : ''} 분야에서 학생들을 위한 발명 키워드 3개를 추천하세요.

    [필수 조건]
    1. 독창성: 기존에 흔히 알려진 '클리셰' 발명품(예: 선풍기 우산, 알람 약통, 스마트 쓰레기통)은 절대 금지합니다.
    2. 필연성: "이게 왜 필요해?"라는 질문에 "이 상황에선 이것밖에 대안이 없으니까"라고 답할 수 있는 페인 포인트(Pain Point) 중심이어야 합니다.
    3. 실용성: 실제 사용했을 때 '있으면 좋겠다'가 아니라 '없으면 너무 불편하겠다' 싶은 기능이어야 합니다.
    4. 학생 수준: ${context}
    
    [출력 형태]
    각 키워드는 "문제를 해결하는 핵심 방식"이 드러나는 이름이어야 합니다.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: '키워드 이름' },
              description: { type: Type.STRING, description: '이 키워드가 해결하는 독보적인 불편함' }
            },
            required: ['name', 'description']
          }
        }
      }
    });

    try {
      return JSON.parse(response.text || '[]');
    } catch (e) {
      console.error("Failed to parse keywords", e);
      return [];
    }
  },

  async generateInventionIdeas(keyword: string, grade: GradeLevel): Promise<InventionIdea[]> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const context = getGradeContext(grade);
    const prompt = `'${keyword}'를 주제로, "기존 제품의 한계를 완벽히 극복한" 발명 아이디어 3가지를 제안하세요.

    [아이디어 검증 기준]
    - 차별성: 시중에 이미 있는 제품이라면, 어떤 부분을 완전히 새롭게 비틀었는지 명확해야 합니다.
    - 효율성: "다른 도구를 쓰면 되지 않나?"라는 반박에 대해, 이 발명품만이 가진 구조적/물리적 강점(시간 단축, 노력 감소, 안전 확보 등)을 설명하세요.
    - 실현가능성: ${context}

    [항목별 작성 가이드]
    1. 핵심 컨셉 및 목적: '어떤 최악의 불편함'을 '어떻게 신선하게' 해결하는지 기술.
    2. 적용 과학 원리: 마찰력, 탄성, 전기 전도, 기압차 등 교과 과정에 나오는 원리를 하나 이상 활용.
    3. 시스템 메커니즘: 사용자가 1단계부터 마지막 단계까지 어떻게 사용하는지 구체적이고 논리적인 과정 설명.

    [출력] JSON 형식으로 3가지 아이디어 반환.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: '아이디어 제목' },
              concept: { type: Type.STRING, description: '왜 이 발명품이어야만 하는가 (차별성 강조)' },
              principles: { type: Type.STRING, description: '적용된 과학적 근거' },
              mechanism: { type: Type.STRING, description: '작동 메커니즘' }
            },
            required: ['title', 'concept', 'principles', 'mechanism']
          }
        }
      }
    });

    try {
      const ideas = JSON.parse(response.text || '[]');
      return ideas.map((idea: any) => ({
        ...idea,
        id: Math.random().toString(36).substr(2, 9),
        keyword: keyword
      }));
    } catch (e) {
      console.error("Failed to parse ideas", e);
      return [];
    }
  },

  async generateInventionImage(idea: InventionIdea): Promise<string | undefined> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `A highly realistic, professional 3D product render of an innovative student invention.
    Product Title: "${idea.title}"
    Functional Core: "${idea.mechanism}"
    Visual Style: Modern industrial design, focus on functional mechanical parts. Clean, well-lit laboratory or studio setting.
    Constraint: NO TEXT, LABELS, or LOGOS in the image. Focus only on the physical form and how it solves the problem. High-quality concept art.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    } catch (e) {
      console.error("Image generation failed", e);
    }
    return undefined;
  }
};

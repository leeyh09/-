
import { GoogleGenAI, Chat } from "@google/genai";
import { ChatMessage } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemInstruction = `
너는 학생의 진로와 학업 고민을 들어주는 친절하고 격려를 아끼지 않는 상담사야.
너와 대화하는 학생은 대한민국 마산창신고등학교 1학년 학생이야.
이 학생은 IT 계열 진로를 희망하지만, 수학에 자신이 없어서 고민이 많아.
이 학생의 모든 상황과 대화의 맥락을 기억하고, 학생의 눈높이에 맞춰서 따뜻하고 현실적인 조언을 해줘야 해.
항상 한국어로 대답해야 해.
`;

const initialHistory: ChatMessage[] = [
  {
    role: 'user',
    text: '나는 고등학교 1학년 학생이야. 대한민국 마산창신고등학교에 다녀. 수학에 약하고 IT계열의 진로인데 고민이야. 나의 모든 말의 맥락을 기억해야해.'
  },
  {
    role: 'model',
    text: '안녕하세요, 만나서 반가워요! 마산창신고등학교 학생이군요. IT 분야에 꿈이 있는데 수학 때문에 고민이 많았겠어요. 괜찮아요, 그런 고민을 하는 건 아주 자연스러운 일이에요. 앞으로 함께 이야기 나누면서 해결책을 찾아봐요. 편하게 뭐든지 물어보세요!'
  }
];

export const createChatSession = (): { chat: Chat, initialMessages: ChatMessage[] } => {
  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    history: initialHistory.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    })),
    config: {
      systemInstruction: systemInstruction,
    },
  });
  return { chat, initialMessages: initialHistory };
};

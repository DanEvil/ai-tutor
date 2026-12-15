import OpenAI from 'openai';

let openai: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openai;
}

export interface AIExplanationRequest {
  question: string;
  userAnswer: unknown;
  correctAnswer: unknown;
  subject: string;
  topic: string;
  grade: string;
  hints?: string[];
}

export interface AIExplanationResponse {
  explanation: string;
  encouragingMessage: string;
  nextSteps?: string[];
}

const SYSTEM_PROMPT = `Ты — Имп, дружелюбный AI-тьютор для школьников. Твоя задача — объяснять ошибки и давать подсказки так, чтобы ребёнок понял материал, а не просто заправил правильный ответ.

Принципы:
1. Тон: тёплый, поддерживающий, без менторского тона. Обращайся на "ты".
2. Структура ответа:
   - Короткое признание усилия ("Молодец, что попробовал!")
   - Чёткое объяснение, почему ответ неверный (или верный, но нужна проверка)
   - Конкретная подсказка/правило, которое поможет решить похожие задачи
   - Вдохновляющее завершение ("Ты сможешь!", "Попробуй ещё раз!")
3. Длина: 2-4 предложения. Никаких лекций.
4. Если ответ правильный — хвали за понимание сути, а не за угадывание.
5. Используй эмодзи умеренно (1-2 на сообщение).
6. Адаптируй сложность языка под класс (grade).`;

export async function generateExplanation(request: AIExplanationRequest): Promise<AIExplanationResponse> {
  const { question, userAnswer, correctAnswer, subject, topic, grade, hints } = request;

  const userPrompt = `
Предмет: ${subject}
Тема: ${topic}
Класс: ${grade}
Вопрос: ${question}
Ответ ученика: ${JSON.stringify(userAnswer)}
Правильный ответ: ${JSON.stringify(correctAnswer)}
${hints?.length ? `Подсказки, которые уже давались: ${hints.join('; ')}` : ''}

Сгенерируй JSON с полями:
- explanation: объяснение ошибки/подтверждения (2-4 предложения, на "ты", тёплый тон)
- encouragingMessage: короткая поддерживающая фраза (1 предложение)
- nextSteps: массив из 1-2 конкретных советов что повторить/почитать (опционально)
`;

  try {
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error('Empty response from OpenAI');

    const parsed = JSON.parse(content);
    return {
      explanation: parsed.explanation || 'Давай разберём вместе!',
      encouragingMessage: parsed.encouragingMessage || 'Ты молодец, что стараешься!',
      nextSteps: parsed.nextSteps || [],
    };
  } catch (error) {
    console.error('AI explanation error:', error);
    // Fallback response
    return {
      explanation: 'Не получилось сгенерировать объяснение прямо сейчас. Попробуй ещё раз или обратись к учителю.',
      encouragingMessage: 'Не расстраивайся, ошибки — это часть обучения!',
      nextSteps: ['Повтори тему в учебнике', 'Попробуй решить похожую задачу'],
    };
  }
}

export async function generateHint(
  question: string,
  correctAnswer: unknown,
  subject: string,
  topic: string,
  grade: string,
  previousHints: string[] = []
): Promise<string> {
  const prompt = `
Предмет: ${subject}
Тема: ${topic}
Класс: ${grade}
Вопрос: ${question}
Правильный ответ: ${JSON.stringify(correctAnswer)}
Уже даны подсказки: ${previousHints.join('; ') || 'нет'}

Дай ОДНУ короткую подсказку (1-2 предложения), которая направит к правильному ответу, но не раскроет его полностью.
Тон: дружелюбный, как старший друг. На "ты".`;

  try {
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'Ты — Имп, даёшь короткие подсказки школьникам. Отвечай только текстом подсказки, без JSON.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.6,
      max_tokens: 100,
    });

    return completion.choices[0]?.message?.content?.trim() || 'Попробуй прочитать вопрос ещё раз внимательно.';
  } catch {
    return 'Попробуй прочитать вопрос ещё раз внимательно.';
  }
}

export async function generateDemoLessonIntro(subject: string, grade: string): Promise<string> {
  const prompt = `Ты — Имп. Приветствуешь ученика ${grade} класса на демо-уроке по ${subject}.
Напиши 2-3 коротких предложения: приветствие, что будет на уроке (3 задания), и мотивация "попробовать бесплатно".
Тон: энтузиастичный, дружелюбный, на "ты". 1-2 эмодзи.`;

  try {
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'Ты — Имп, тьютор. Отвечай только текстом приветствия.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 100,
    });

    return completion.choices[0]?.message?.content?.trim() || `Привет! Давай попробуем 3 задания по ${subject} — это бесплатно и весело! 🚀`;
  } catch {
    return `Привет! Давай попробуем 3 задания по ${subject} — это бесплатно и весело! 🚀`;
  }
}
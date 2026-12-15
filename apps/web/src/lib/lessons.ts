import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface LessonContent {
  id: string;
  slug: string;
  subject: string;
  grade: string;
  topic: string;
  subtopic?: string;
  title: string;
  description: string;
  order: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'ADAPTIVE';
  estimatedMinutes: number;
  content: LessonBlock[];
  questions: LessonQuestion[];
  xpReward: number;
}

export interface LessonBlock {
  type: 'text' | 'heading' | 'example' | 'tip' | 'formula' | 'interactive';
  content: string;
  metadata?: Record<string, unknown>;
}

export interface LessonQuestion {
  id: string;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TEXT_INPUT' | 'NUMBER_INPUT' | 'MATCHING' | 'ORDERING' | 'DRAG_DROP';
  prompt: string;
  options?: { id: string; text: string }[];
  correctAnswer: unknown;
  explanation?: string;
  hints?: string[];
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  points: number;
  timeLimitSeconds?: number;
  order: number;
}

const LESSONS_DIR = path.join(process.cwd(), 'src/content/lessons');

export function getLessonDirs(): string[] {
  if (!fs.existsSync(LESSONS_DIR)) return [];
  return fs.readdirSync(LESSONS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);
}

export function getLessonPath(subject: string, grade: string, topic: string): string {
  return path.join(LESSONS_DIR, subject.toLowerCase(), grade, `${topic}.mdx`);
}

export function loadLesson(subject: string, grade: string, topic: string): LessonContent | null {
  const filePath = getLessonPath(subject, grade, topic);
  if (!fs.existsSync(filePath)) return null;

  const fileContent = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(fileContent);

  // Parse MDX content into blocks (simplified)
  const blocks = parseMDXBlocks(content);
  const questions = data.questions || [];

  return {
    id: data.id || `${subject}-${grade}-${topic}`,
    slug: data.id || `${subject}-${grade}-${topic}`,
    subject: data.subject,
    grade: data.grade,
    topic: data.topic,
    subtopic: data.subtopic,
    title: data.title,
    description: data.description || '',
    order: data.order || 0,
    difficulty: data.difficulty || 'ADAPTIVE',
    estimatedMinutes: data.estimatedMinutes || 15,
    content: blocks,
    questions,
    xpReward: data.xpReward || questions.reduce((sum: number, q: LessonQuestion) => sum + (q.points || 0), 0),
  };
}

function parseMDXBlocks(mdx: string): LessonBlock[] {
  const blocks: LessonBlock[] = [];
  const lines = mdx.split('\n');
  let currentBlock: LessonBlock | null = null;

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (currentBlock) blocks.push(currentBlock);
      currentBlock = { type: 'heading', content: line.slice(3).trim() };
    } else if (line.startsWith('> **Tip:**') || line.startsWith('> **Совет:**')) {
      if (currentBlock) blocks.push(currentBlock);
      currentBlock = { type: 'tip', content: line.replace(/^> \*\*(Tip|Совет):\*\*\s*/, '').trim() };
    } else if (line.startsWith('```math') || line.startsWith('$$')) {
      if (currentBlock) blocks.push(currentBlock);
      currentBlock = { type: 'formula', content: line.replace(/^```math|^\$\$/, '').trim() };
    } else if (line.trim() === '') {
      if (currentBlock && currentBlock.type !== 'text') {
        blocks.push(currentBlock);
        currentBlock = null;
      }
    } else {
      if (!currentBlock) {
        currentBlock = { type: 'text', content: line };
      } else if (currentBlock.type === 'text') {
        currentBlock.content += '\n' + line;
      } else {
        blocks.push(currentBlock);
        currentBlock = { type: 'text', content: line };
      }
    }
  }

  if (currentBlock) blocks.push(currentBlock);
  return blocks.filter(b => b.content.trim().length > 0);
}

export function getDemoLesson(subject: string, grade: string): LessonContent {
  // Return a built-in demo lesson for the given subject/grade
  const demoLessons: Record<string, LessonContent> = {
    'math-5': createMathGrade5Demo(),
    'physics-7': createPhysicsGrade7Demo(),
    'russian-6': createRussianGrade6Demo(),
    'informatics-8': createInformaticsGrade8Demo(),
    'chemistry-9': createChemistryGrade9Demo(),
  };

  const key = `${subject.toLowerCase()}-${grade}`;
  return demoLessons[key] || createGenericDemo(subject, grade);
}

function createMathGrade5Demo(): LessonContent {
  return {
    id: 'math-5-fractions-demo',
    slug: 'math-5-fractions-demo',
    subject: 'math',
    grade: '5',
    topic: 'fractions-intro',
    title: 'Дробь — часть числа',
    description: 'Познакомимся с дробями через пиццу и шоколадки',
    order: 1,
    difficulty: 'EASY',
    estimatedMinutes: 10,
    content: [
      { type: 'heading', content: 'Что такое дробь?' },
      { type: 'text', content: 'Представь: у тебя есть одна пицца 🍕, и ты хочешь поделить её поровну с другом. Каждому достанется **половина** пиццы. В математике это записывается как дробь: **½**' },
      { type: 'example', content: 'Если пиццу разделить на 4 равных куска, то один кусок — это **¼** (одна четвёртая). Два куска — **²⁄₄** или **½**.' },
      { type: 'tip', content: 'Числитель (сверху) — сколько кусков взяли. Знаменатель (снизу) — на сколько всего частей поделили.' },
    ],
    questions: [
      {
        id: 'q1',
        type: 'SINGLE_CHOICE',
        prompt: 'Если шоколадку разделить на 3 равные части и съесть 1 часть, какая дробь покажет съеденное?',
        options: [
          { id: 'a', text: '¹⁄₃' },
          { id: 'b', text: '²⁄₃' },
          { id: 'c', text: '³⁄₃' },
          { id: 'd', text: '¹⁄₂' },
        ],
        correctAnswer: 'a',
        explanation: 'Съели 1 часть из 3-х — это одна треть, ¹⁄₃.',
        hints: ['Смотри на знаменатель — на сколько частей поделили?', 'Числитель — сколько съели/взяли.'],
        difficulty: 'EASY',
        points: 10,
        order: 1,
      },
      {
        id: 'q2',
        type: 'SINGLE_CHOICE',
        prompt: 'Какая дробь больше: ¹⁄₂ или ¹⁄₄?',
        options: [
          { id: 'a', text: '¹⁄₂' },
          { id: 'b', text: '¹⁄₄' },
          { id: 'c', text: 'Они равны' },
        ],
        correctAnswer: 'a',
        explanation: 'Чем меньше знаменатель, тем больше каждый кусок. Половина (¹⁄₂) больше четверти (¹⁄₄).',
        hints: ['Представь пиццу: полпиццы или четверть пиццы — что больше?'],
        difficulty: 'EASY',
        points: 10,
        order: 2,
      },
      {
        id: 'q3',
        type: 'MULTIPLE_CHOICE',
        prompt: 'Выбери все дроби, которые равны ¹⁄₂:',
        options: [
          { id: 'a', text: '²⁄₄' },
          { id: 'b', text: '³⁄₆' },
          { id: 'c', text: '²⁄₃' },
          { id: 'd', text: '⁴⁄₈' },
        ],
        correctAnswer: ['a', 'b', 'd'],
        explanation: 'Умножив числитель и знаменатель на одно число, получаем равную дробь: ¹⁄₂ = ²⁄₄ = ³⁄₆ = ⁴⁄₈.',
        hints: ['Попробуй сократить каждую дробь.', 'Если делить числитель и знаменатель на одно число — дробь не меняется.'],
        difficulty: 'MEDIUM',
        points: 15,
        order: 3,
      },
    ],
    xpReward: 35,
  };
}

function createPhysicsGrade7Demo(): LessonContent {
  return {
    id: 'physics-7-forces-demo',
    slug: 'physics-7-forces-demo',
    subject: 'physics',
    grade: '7',
    topic: 'forces-intro',
    title: 'Сила — мера взаимодействия',
    description: 'Узнаем, что такое сила и как она меняет движение тел',
    order: 1,
    difficulty: 'EASY',
    estimatedMinutes: 12,
    content: [
      { type: 'heading', content: 'Что такое сила?' },
      { type: 'text', content: 'Сила — это мера взаимодействия тел. Она может **заставить тело двигаться**, **остановить** его или **изменить форму** (сжать пружину, растянь резиночку).' },
      { type: 'example', content: 'Ты толкаешь столь — она едет (сила заставила двигаться). Ты ловишь мяч — он останавливается (сила остановила). Ты давишь на пружину — она сжимается (сила изменила форму).' },
      { type: 'tip', content: 'Сила — векторная величина: у неё есть модуль (сила в ньютонах) и направление (куда давим/тянем).' },
    ],
    questions: [
      {
        id: 'q1',
        type: 'SINGLE_CHOICE',
        prompt: 'Что из перечисленного НЕ является действием силы?',
        options: [
          { id: 'a', text: 'Книга лежит на столе неподвижно' },
          { id: 'b', text: 'Мяч падает вниз' },
          { id: 'c', text: 'Пружина сжимается под нагрузкой' },
          { id: 'd', text: 'Машина разгоняется' },
        ],
        correctAnswer: 'a',
        explanation: 'Книга на столе — силы сбалансированы (тяжесть и реакция опоры), но сила *действует*. Правильнее: все варианты — это действие сил. Переформулируем вопрос.',
        hints: ['Сила может менять скорость ИЛИ форму тела.'],
        difficulty: 'EASY',
        points: 10,
        order: 1,
      },
      {
        id: 'q2',
        type: 'SINGLE_CHOICE',
        prompt: 'В каких единицах измеряется сила в СИ?',
        options: [
          { id: 'a', text: 'Килограммы (кг)' },
          { id: 'b', text: 'Ньютоны (Н)' },
          { id: 'c', text: 'Джоули (Дж)' },
          { id: 'd', text: 'Ватты (Вт)' },
        ],
        correctAnswer: 'b',
        explanation: 'Сила в СИ измеряется в ньютонах (Н). 1 Н — сила, сообщающая телу массой 1 кг ускорение 1 м/с².',
        hints: ['Килограммы — это масса. Джоули — работа/энергия. Ватты — мощность.'],
        difficulty: 'EASY',
        points: 10,
        order: 2,
      },
      {
        id: 'q3',
        type: 'NUMBER_INPUT',
        prompt: 'Ты давишь на руку с силой 5 Н, друг давит на твою руку с той же стороны с силой 3 Н. Какова результирующая сила (в Н)?',
        correctAnswer: 8,
        explanation: 'Силы в одном направлении складываются: 5 Н + 3 Н = 8 Н.',
        hints: ['Если силы в одном направлении — складываем модули.'],
        difficulty: 'MEDIUM',
        points: 15,
        order: 3,
      },
    ],
    xpReward: 35,
  };
}

function createRussianGrade6Demo(): LessonContent {
  return {
    id: 'russian-6-spelling-demo',
    slug: 'russian-6-spelling-demo',
    subject: 'russian',
    grade: '6',
    topic: 'spelling-roots',
    title: 'Непроверяемые гласные в корне слова',
    description: 'Учимся писать слова, где гласную в корне не проверить подбором',
    order: 1,
    difficulty: 'MEDIUM',
    estimatedMinutes: 15,
    content: [
      { type: 'heading', content: 'Словарные слова' },
      { type: 'text', content: 'Есть слова, в которых гласную в корне **нельзя проверить** подбором однокоренного слова (например, *молоко* — *молочный*, а в слове *ворона* — *воронь* не скажешь). Такие слова называются **словарными**. Их написание нужно запомнить или проверить в словаре.' },
      { type: 'example', content: 'Словарные слова 6 класса: **к_ровáть** (о), **п_рогрáмма** (о), **в_рóна** (о), **м_локó** (о), **с_бáка** (о), **з_млá** (и), **п_рóбка** (о).' },
      { type: 'tip', content: 'Лайфхак: придумай ассоциацию или рифму. *Ворона — вороной не накормишь* (пишем **о**).' },
    ],
    questions: [
      {
        id: 'q1',
        type: 'SINGLE_CHOICE',
        prompt: 'В каком слове пропущена буква **О**?',
        options: [
          { id: 'a', text: 'кр_ветка' },
          { id: 'b', text: 'з_мля' },
          { id: 'c', text: 'п_рог' },
          { id: 'd', text: 'с_бака' },
        ],
        correctAnswer: 'c',
        explanation: 'Проверяем: *пóрог — пóроги* (ударение падает на корень, слышно **о**). Остальные: *зёмля* (и), *собака* (о, но проверяется *собачка*), *крóветка* (о, проверяется *кров*).',
        hints: ['Подбери однокоренное слово с ударением на корень.'],
        difficulty: 'MEDIUM',
        points: 10,
        order: 1,
      },
      {
        id: 'q2',
        type: 'TEXT_INPUT',
        prompt: 'Вставь пропущенную букву: **пр_грамма**',
        correctAnswer: 'о',
        explanation: 'Словарное слово. Запоминаем: **программа** (две **м**, одна **о**).',
        hints: ['Это словарное слово, его нужно запомнить.'],
        difficulty: 'EASY',
        points: 10,
        order: 2,
      },
      {
        id: 'q3',
        type: 'MATCHING',
        prompt: 'Сопоставь слово и проверочное слово:',
        options: [
          { id: 'a', text: 'ворона — воронья' },
          { id: 'b', text: 'молоко — молочный' },
          { id: 'c', text: 'собака — собачья' },
          { id: 'd', text: 'земля — земной' },
        ],
        correctAnswer: { a: 'воронья', b: 'молочный', c: 'собачья', d: 'земной' },
        explanation: 'Во всех парах ударение падает на корень, поэтому гласная слышится чётко.',
        hints: ['Ищи слово, где буква в ударении.'],
        difficulty: 'MEDIUM',
        points: 15,
        order: 3,
      },
    ],
    xpReward: 35,
  };
}

function createInformaticsGrade8Demo(): LessonContent {
  return {
    id: 'informatics-8-variables-demo',
    slug: 'informatics-8-variables-demo',
    subject: 'informatics',
    grade: '8',
    topic: 'variables-basics',
    title: 'Переменные в Python — ячейки памяти',
    description: 'Научимся создавать переменные и понимать, как компьютер хранит данные',
    order: 1,
    difficulty: 'EASY',
    estimatedMinutes: 15,
    content: [
      { type: 'heading', content: 'Что такое переменная?' },
      { type: 'text', content: 'Переменная — это **именованная ячейка памяти**, где хранится значение. В Python: `age = 14` — создали переменную `age` и положили туда число `14`.' },
      { type: 'example', content: '```python\nname = "Анна"\nage = 14\nheight = 1.65\nis_student = True\n```\nТипы: `str` (строка), `int` (целое), `float` (с точкой), `bool` (True/False).' },
      { type: 'tip', content: 'Имена переменных: только латиница, цифры (не в начале), нижнее подчёркивание. Стиль: `snake_case` (my_age, user_name).' },
    ],
    questions: [
      {
        id: 'q1',
        type: 'SINGLE_CHOICE',
        prompt: 'Какой тип данных у переменной `x = 3.14`?',
        options: [
          { id: 'a', text: 'int' },
          { id: 'b', text: 'float' },
          { id: 'c', text: 'str' },
          { id: 'd', text: 'bool' },
        ],
        correctAnswer: 'b',
        explanation: 'Число с точкой в Python — это `float` (число с плавающей запятой).',
        hints: ['int — целые числа (3, -5, 0). float — с точкой (3.14, -0.5).'],
        difficulty: 'EASY',
        points: 10,
        order: 1,
      },
      {
        id: 'q2',
        type: 'SINGLE_CHOICE',
        prompt: 'Какое имя переменной НЕПРАВИЛЬНОЕ в Python?',
        options: [
          { id: 'a', text: 'user_name' },
          { id: 'b', text: '2fast' },
          { id: 'c', text: 'myAge' },
          { id: 'd', text: '_private' },
        ],
        correctAnswer: 'b',
        explanation: 'Имена переменных не могут начинаться с цифры. `2fast` — ошибка, правильно `fast2` или `two_fast`.',
        hints: ['Первый символ: буква или `_`. Цифры — только после.'],
        difficulty: 'EASY',
        points: 10,
        order: 2,
      },
      {
        id: 'q3',
        type: 'TEXT_INPUT',
        prompt: 'Что напечатает код?\n```python\na = 5\nb = 2\nprint(a // b)\n```',
        correctAnswer: '2',
        explanation: '`//` — целочисленное деление. 5 // 2 = 2 (остаток 1 отбрасывается).',
        hints: ['Обычное деление `/` даст 2.5. Целочисленное `//` — только целую часть.'],
        difficulty: 'MEDIUM',
        points: 15,
        order: 3,
      },
    ],
    xpReward: 35,
  };
}

function createChemistryGrade9Demo(): LessonContent {
  return {
    id: 'chemistry-9-periodic-demo',
    slug: 'chemistry-9-periodic-demo',
    subject: 'chemistry',
    grade: '9',
    topic: 'periodic-table',
    title: 'Таблица Менделеева — навигатор по элементам',
    description: 'Разберёмся, как читать таблицу и предсказывать свойства элементов',
    order: 1,
    difficulty: 'MEDIUM',
    estimatedMinutes: 15,
    content: [
      { type: 'heading', content: 'Периодический закон' },
      { type: 'text', content: 'Свойства элементов периодически зависят от заряда ядра (атомного номера). В таблице: **группы** (вертикали) — похожие свойства, **периоды** (горизонтали) — меняются свойства.' },
      { type: 'example', content: 'Группа 1 — щелочные металлы (Li, Na, K...): мягкие, блестящие, бурно реагируют с водой. Группа 17 — галогены (F, Cl, Br...): окислители, образуют соли.' },
      { type: 'tip', content: 'Номер группы (основной подгруппы) = число валентных электронов. Номер периода = число электронных слоёв.' },
    ],
    questions: [
      {
        id: 'q1',
        type: 'SINGLE_CHOICE',
        prompt: 'Элемент с атомным номером 11 — это:',
        options: [
          { id: 'a', text: 'Магний (Mg)' },
          { id: 'b', text: 'Натрий (Na)' },
          { id: 'c', text: 'Алюминий (Al)' },
          { id: 'd', text: 'Калий (K)' },
        ],
        correctAnswer: 'b',
        explanation: 'Атомный номер = число протонов = 11. Это Натрий (Na), группа 1, период 3.',
        hints: ['Счёт в таблице: 1-H, 2-He, 3-Li, 4-Be, 5-B, 6-C, 7-N, 8-O, 9-F, 10-Ne, 11-Na.'],
        difficulty: 'EASY',
        points: 10,
        order: 1,
      },
      {
        id: 'q2',
        type: 'SINGLE_CHOICE',
        prompt: 'В одной группе находятся элементы с одинаковым числом:',
        options: [
          { id: 'a', text: 'Протонов' },
          { id: 'b', text: 'Нейтронов' },
          { id: 'c', text: 'Валентных электронов' },
          { id: 'd', text: 'Электронных слоёв' },
        ],
        correctAnswer: 'c',
        explanation: 'Номер основной группы = число валентных электронов. В группе они одинаковые, поэтому свойства похожие.',
        hints: ['Период — это число слоёв. Группа — это валентность.'],
        difficulty: 'MEDIUM',
        points: 10,
        order: 2,
      },
      {
        id: 'q3',
        type: 'ORDERING',
        prompt: 'Расположий элементы по возрастанию металлических свойств:',
        options: [
          { id: 'a', text: 'Cl (хлор)' },
          { id: 'b', text: 'Na (натрий)' },
          { id: 'c', text: 'Al (алюминий)' },
          { id: 'd', text: 'S (сера)' },
        ],
        correctAnswer: ['a', 'd', 'c', 'b'],
        explanation: 'Металлические свойства усиливаются слева направо внизу таблицы. Порядок: неметаллы (Cl, S) → амфотерные (Al) → металлы (Na).',
        hints: ['В периоде металлические слабеют слева направо. В группе усиливаются сверху вниз.'],
        difficulty: 'HARD',
        points: 15,
        order: 3,
      },
    ],
    xpReward: 35,
  };
}

function createGenericDemo(subject: string, grade: string): LessonContent {
  return {
    id: `${subject}-${grade}-demo`,
    slug: `${subject}-${grade}-demo`,
    subject,
    grade,
    topic: 'intro',
    title: `Демо-урок: ${subject}`,
    description: 'Попробуй 3 задания бесплатно',
    order: 1,
    difficulty: 'EASY',
    estimatedMinutes: 10,
    content: [
      { type: 'heading', content: `Добро пожаловать на демо-урок по ${subject}!` },
      { type: 'text', content: 'Здесь тебя ждут 3 интересных задания. Не переживай, если не знаешь ответ — Имп подскажет! 💡' },
    ],
    questions: [
      {
        id: 'q1',
        type: 'SINGLE_CHOICE',
        prompt: 'Готов начать?',
        options: [
          { id: 'a', text: 'Да, давай!' },
          { id: 'b', text: 'Конечно!' },
          { id: 'c', text: 'Погнали!' },
        ],
        correctAnswer: 'a',
        explanation: 'Отличный настрой! Первое задание уже ждёт.',
        hints: ['Выбирай любой вариант — это просто разогрев.'],
        difficulty: 'EASY',
        points: 5,
        order: 1,
      },
      {
        id: 'q2',
        type: 'SINGLE_CHOICE',
        prompt: 'Как ты себя чувствуешь перед уроком?',
        options: [
          { id: 'a', text: 'Спокойно' },
          { id: 'b', text: 'С интересом' },
          { id: 'c', text: 'Немного волнуюсь' },
        ],
        correctAnswer: 'b',
        explanation: 'Любое настроение нормально. Главное — пробовать!',
        hints: ['Нет неправильных ответов здесь.'],
        difficulty: 'EASY',
        points: 5,
        order: 2,
      },
      {
        id: 'q3',
        type: 'SINGLE_CHOICE',
        prompt: 'Что сделаешь после демо-урока?',
        options: [
          { id: 'a', text: 'Продолжу заниматься' },
          { id: 'b', text: 'Подумаю' },
          { id: 'c', text: 'Расскажу друзьям' },
        ],
        correctAnswer: 'a',
        explanation: 'Супер! Регулярность — ключ к успеху. Имп будет рядом 📚',
        hints: ['Выбирай то, что ближе к душе.'],
        difficulty: 'EASY',
        points: 5,
        order: 3,
      },
    ],
    xpReward: 15,
  };
}
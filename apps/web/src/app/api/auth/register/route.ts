import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/prisma'
import { hashPassword, createToken, setSessionCookie, createCsrfToken, hashCsrfToken } from '@/lib/auth'

// Enums inline to avoid import issues with Prisma Client
const GradeEnum = {
  GRADE_5: 'GRADE_5',
  GRADE_6: 'GRADE_6',
  GRADE_7: 'GRADE_7',
  GRADE_8: 'GRADE_8',
  GRADE_9: 'GRADE_9',
  GRADE_10: 'GRADE_10',
  GRADE_11: 'GRADE_11',
} as const

const GoalEnum = {
  CATCH_UP: 'CATCH_UP',
  EXAM_PREP: 'EXAM_PREP',
  OLYMPIAD: 'OLYMPIAD',
  MAINTAIN: 'MAINTAIN',
} as const

const SubjectEnum = {
  MATH: 'MATH',
  PHYSICS: 'PHYSICS',
  RUSSIAN: 'RUSSIAN',
  INFORMATICS: 'INFORMATICS',
  CHEMISTRY: 'CHEMISTRY',
  BIOLOGY: 'BIOLOGY',
  HISTORY: 'HISTORY',
  SOCIAL_STUDIES: 'SOCIAL_STUDIES',
  GEOGRAPHY: 'GEOGRAPHY',
  ENGLISH: 'ENGLISH',
} as const

type Grade = keyof typeof GradeEnum
type Goal = keyof typeof GoalEnum
type Subject = keyof typeof SubjectEnum

const registerSchema = z.object({
  email: z.string().email('Неверный формат email'),
  password: z.string().min(8, 'Пароль должен быть минимум 8 символов'),
  name: z.string().min(2, 'Имя должно быть минимум 2 символа').max(100),
  grade: z.nativeEnum(GradeEnum).optional(),
  goal: z.nativeEnum(GoalEnum).optional(),
  selectedSubjects: z.array(z.nativeEnum(SubjectEnum)).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Ошибка валидации', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, password, name, grade, goal, selectedSubjects } = validation.data;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Пользователь с таким email уже существует' },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        name,
        grade: grade as Grade | null,
        goal: goal as Goal | null,
        selectedSubjects: (selectedSubjects || []) as Subject[],
        role: 'STUDENT',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        grade: true,
        goal: true,
        selectedSubjects: true,
        createdAt: true,
      },
    });

    // Create free subscription
    await prisma.subscription.create({
      data: {
        userId: user.id,
        plan: 'FREE',
        status: 'ACTIVE',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      },
    });

    // Create session token
    const sessionId = crypto.randomUUID();
    const token = await createToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      sessionId,
    });

    // Create session record
    await prisma.session.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    // Set cookie
    setSessionCookie(token);

    // Generate CSRF token
    const csrfToken = createCsrfToken();
    const csrfHash = await hashCsrfToken(csrfToken);

    // Return user data (without sensitive info)
    const response = NextResponse.json({
      user,
      csrfToken,
    });

    response.cookies.set('csrf_token', csrfHash, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Ошибка сервера при регистрации' },
      { status: 500 }
    );
  }
}
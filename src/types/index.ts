export type Language = 'uz' | 'ru';

export type GradeLevel = 1 | 2 | 3 | 4;

export type Difficulty = 'easy' | 'medium' | 'hard';

export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'true_false'
  | 'image_choice'
  | 'numeric'
  | 'matching'
  | 'word_order';

export interface LocalizedText {
  uz: string;
  ru: string;
}

export interface Subject {
  id: string;
  name: LocalizedText;
  icon: string;
  color: string;
  description: LocalizedText;
}

export interface Topic {
  id: string;
  subjectId: string;
  grade: GradeLevel;
  title: LocalizedText;
  summary: LocalizedText;
}

export interface Lesson {
  id: string;
  topicId: string;
  subjectId: string;
  grade: GradeLevel;
  title: LocalizedText;
  content: LocalizedText;
  keyPoints: { uz: string[]; ru: string[] };
  quizId?: string;
}

export interface AnswerOption {
  id: string;
  label: string;
  text: LocalizedText;
  isCorrect: boolean;
}

export interface MatchingPair {
  id: string;
  left: LocalizedText;
  right: LocalizedText;
}

export interface Question {
  id: string;
  subjectId: string;
  topicId: string;
  grade: GradeLevel;
  difficulty: Difficulty;
  type: QuestionType;
  prompt: LocalizedText;
  explanation: LocalizedText;
  points: number;
  timeLimitSec: number;
  visualEmoji?: string;
  imageUrl?: string;
  options: AnswerOption[];
  correctNumeric?: number;
  matchingPairs?: MatchingPair[];
  orderedWords?: { uz: string[]; ru: string[] };
}

export interface Quiz {
  id: string;
  title: LocalizedText;
  subjectId: string;
  topicId: string;
  grade: GradeLevel;
  questionIds: string[];
  totalDurationMin: number;
  shuffleQuestions: boolean;
}

export interface StudentAnswerRecord {
  questionId: string;
  isCorrect: boolean;
  pointsEarned: number;
  timeSpentSec: number;
  answerSummary: string;
}

export interface QuizResult {
  id: string;
  studentName: string;
  grade: GradeLevel;
  className?: string;
  quizId: string;
  quizTitle: string;
  subjectId: string;
  subjectName: string;
  topicName: string;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  score: number;
  maxScore: number;
  percentage: number;
  durationSec: number;
  mode: 'quiz' | 'game';
  gameName?: string;
  answers: StudentAnswerRecord[];
  weakTopics: string[];
  completedAt: string;
  telegramSent: boolean;
}

export interface TelegramConfig {
  botToken: string;
  adminChatIds: string[];
}

export interface TelegramNotificationLog {
  id: string;
  dedupeKey: string;
  chatId: string;
  message: string;
  status: 'sent' | 'pending';
  error?: string;
  createdAt: string;
  sentAt?: string;
}

export interface AppState {
  language: Language;
  activeStudentName: string;
  activeStudentAvatar: string;
  activeStudentGrade: GradeLevel;
  soundEnabled: boolean;
  results: QuizResult[];
  telegramLogs: TelegramNotificationLog[];
}

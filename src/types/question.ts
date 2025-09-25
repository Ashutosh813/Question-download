export interface Question {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  raw: string;
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  question?: Question;
}

export interface QuestionBox {
  id: string;
  content: string;
  isValid: boolean;
  error?: string;
  questions: Question[];
}
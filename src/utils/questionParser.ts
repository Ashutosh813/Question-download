import { Question, ValidationResult } from '../types/question';

export function parseQuestions(input: string): ValidationResult[] {
  const lines = input.trim().split('\n').filter(line => line.trim() !== '');
  const results: ValidationResult[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    try {
      const question = parseQuestionLine(line, i + 1);
      results.push({
        isValid: true,
        question
      });
    } catch (error) {
      results.push({
        isValid: false,
        error: `Line ${i + 1}: ${error instanceof Error ? error.message : 'Invalid format'}`
      });
    }
  }
  
  return results;
}

function parseQuestionLine(line: string, lineNumber: number): Question {
  // Split by 3 spaces first to separate question from options+answer
  const questionParts = line.split('   ');
  
  if (questionParts.length < 2) {
    throw new Error('Question and options must be separated by 3 spaces');
  }
  
  const questionText = questionParts[0].trim();
  const optionsAndAnswer = questionParts.slice(1).join('   ');
  
  // Split options by 2 spaces
  const optionParts = optionsAndAnswer.split('  ').filter(part => part.trim() !== '');
  
  if (optionParts.length < 5) {
    throw new Error('Must have 4 options and 1 correct answer separated by 2 spaces');
  }
  
  // Last part is the correct answer, rest are options
  const correctAnswer = optionParts[optionParts.length - 1].trim();
  const options = optionParts.slice(0, 4).map(opt => opt.trim());
  
  if (options.length !== 4) {
    throw new Error('Must have exactly 4 options');
  }
  
  if (!questionText) {
    throw new Error('Question text cannot be empty');
  }
  
  if (!correctAnswer) {
    throw new Error('Correct answer cannot be empty');
  }
  
  return {
    id: `q_${Date.now()}_${lineNumber}`,
    question: questionText,
    optionA: options[0],
    optionB: options[1],
    optionC: options[2],
    optionD: options[3],
    correctAnswer: correctAnswer,
    raw: line
  };
}

export function removeDuplicates(questions: Question[]): { unique: Question[], duplicateCount: number } {
  const seen = new Set<string>();
  const unique: Question[] = [];
  let duplicateCount = 0;
  
  for (const question of questions) {
    const key = question.question.toLowerCase().trim();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(question);
    } else {
      duplicateCount++;
    }
  }
  
  return { unique, duplicateCount };
}
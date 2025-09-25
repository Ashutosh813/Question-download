import * as XLSX from 'xlsx';
import { Question } from '../types/question';

export function exportToExcel(questions: Question[]): void {
  // Create worksheet data
  const worksheetData = [
    ['Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Answer']
  ];
  
  questions.forEach(q => {
    worksheetData.push([
      q.question,
      q.optionA,
      q.optionB,
      q.optionC,
      q.optionD,
      q.correctAnswer
    ]);
  });
  
  // Create workbook and worksheet
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
  
  // Set column widths
  const colWidths = [
    { wch: 50 }, // Question
    { wch: 20 }, // Option A
    { wch: 20 }, // Option B
    { wch: 20 }, // Option C
    { wch: 20 }, // Option D
    { wch: 20 }  // Correct Answer
  ];
  worksheet['!cols'] = colWidths;
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Questions');
  
  // Generate filename with timestamp
  const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
  const filename = `questions_${timestamp}.xlsx`;
  
  // Write and download file
  XLSX.writeFile(workbook, filename);
}
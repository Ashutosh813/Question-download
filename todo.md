# Question Format Converter Web App - MVP

## Core Features to Implement:
1. **Question Input System**
   - Multiple input boxes for questions
   - Each box has "Confirm Upload" button and "+" button to add more boxes
   - Format validation for each input box

2. **Format Validation**
   - Parse format: Question(3 spaces)Option A(2 spaces)Option B(2 spaces)Option C(2 spaces)Option D(3 spaces)Correct Answer
   - Red warning with vibration for incorrect format
   - Popup messages showing which question has issues

3. **Duplicate Detection**
   - Check for duplicate questions across all boxes
   - Show popup with duplicate count and uploaded count
   - Skip duplicates during processing

4. **Excel Export**
   - Convert validated questions to Excel (.xlsx) format
   - Download functionality
   - Mobile-friendly download

## Files to Create:
1. **src/pages/Index.tsx** - Main application page
2. **src/components/QuestionInput.tsx** - Individual question input component
3. **src/components/ValidationMessage.tsx** - Warning/success message component
4. **src/utils/questionParser.ts** - Question format parsing logic
5. **src/utils/excelExporter.ts** - Excel file generation logic
6. **src/types/question.ts** - TypeScript types for questions

## Implementation Strategy:
- Use React state to manage multiple input boxes
- Implement format validation with regex
- Use xlsx library for Excel generation
- Add vibration API for mobile devices
- Use Tailwind for responsive design
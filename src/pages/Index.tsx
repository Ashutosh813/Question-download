import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Upload } from 'lucide-react';
import QuestionInput from '../components/QuestionInput';
import ValidationMessage from '../components/ValidationMessage';
import { QuestionBox, Question } from '../types/question';
import { removeDuplicates } from '../utils/questionParser';
import { exportToExcel } from '../utils/excelExporter';

// Global storage for processed questions
declare global {
  interface Window {
    processedQuestions?: Question[];
  }
}

export default function Index() {
  const [questionBoxes, setQuestionBoxes] = useState<QuestionBox[]>([
    {
      id: `box_${Date.now()}`,
      content: '',
      isValid: true,
      questions: []
    }
  ]);
  
  const [notification, setNotification] = useState<{
    type: 'error' | 'success' | 'info';
    message: string;
  } | null>(null);

  const addQuestionBox = () => {
    const newBox: QuestionBox = {
      id: `box_${Date.now()}`,
      content: '',
      isValid: true,
      questions: []
    };
    setQuestionBoxes([...questionBoxes, newBox]);
  };

  const removeQuestionBox = (id: string) => {
    if (questionBoxes.length > 1) {
      setQuestionBoxes(questionBoxes.filter(box => box.id !== id));
    }
  };

  const updateQuestionBox = (id: string, updates: Partial<QuestionBox>) => {
    setQuestionBoxes(questionBoxes.map(box => 
      box.id === id ? { ...box, ...updates } : box
    ));
  };

  const handleUploadAll = () => {
    const invalidBoxes = questionBoxes.filter(box => !box.isValid || box.questions.length === 0);
    
    if (invalidBoxes.length > 0) {
      setNotification({
        type: 'error',
        message: `Please fix validation errors in ${invalidBoxes.length} box${invalidBoxes.length !== 1 ? 'es' : ''} before uploading all questions.`
      });
      return;
    }

    // Collect all questions
    const allQuestions: Question[] = [];
    questionBoxes.forEach(box => {
      allQuestions.push(...box.questions);
    });

    if (allQuestions.length === 0) {
      setNotification({
        type: 'error',
        message: 'No valid questions found to upload.'
      });
      return;
    }

    // Remove duplicates
    const { unique, duplicateCount } = removeDuplicates(allQuestions);
    
    let message = `Successfully processed ${unique.length} unique question${unique.length !== 1 ? 's' : ''}`;
    if (duplicateCount > 0) {
      message += `. ${duplicateCount} duplicate question${duplicateCount !== 1 ? 's were' : ' was'} skipped.`;
    }

    setNotification({
      type: 'success',
      message
    });

    // Store processed questions for download
    window.processedQuestions = unique;
  };

  const handleDownload = () => {
    const processedQuestions = window.processedQuestions;
    
    if (!processedQuestions || processedQuestions.length === 0) {
      setNotification({
        type: 'error',
        message: 'No questions available for download. Please upload questions first.'
      });
      return;
    }

    try {
      exportToExcel(processedQuestions);
      setNotification({
        type: 'success',
        message: `Successfully downloaded ${processedQuestions.length} questions as Excel file.`
      });
    } catch (error) {
      setNotification({
        type: 'error',
        message: `Download failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      });
    }
  };

  const hasValidQuestions = questionBoxes.some(box => box.isValid && box.questions.length > 0);
  const processedQuestions = window.processedQuestions;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Question Format Converter
            </CardTitle>
            <p className="text-center text-muted-foreground mt-2">
              Convert your questions to Excel format easily
            </p>
          </CardHeader>
        </Card>

        {notification && (
          <ValidationMessage
            type={notification.type}
            message={notification.message}
            onClose={() => setNotification(null)}
          />
        )}

        <div className="space-y-6">
          {questionBoxes.map((box, index) => (
            <QuestionInput
              key={box.id}
              box={box}
              index={index}
              onUpdate={updateQuestionBox}
              onAddNew={addQuestionBox}
              onRemove={removeQuestionBox}
              canRemove={questionBoxes.length > 1}
            />
          ))}
        </div>

        <Card className="mt-8">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={handleUploadAll}
                disabled={!hasValidQuestions}
                size="lg"
                className="flex items-center space-x-2"
              >
                <Upload className="h-5 w-5" />
                <span>Upload All Questions</span>
              </Button>
              
              <Button
                onClick={handleDownload}
                disabled={!processedQuestions || processedQuestions.length === 0}
                variant="outline"
                size="lg"
                className="flex items-center space-x-2"
              >
                <Download className="h-5 w-5" />
                <span>Download Excel</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Format Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <p><strong>Required Format:</strong></p>
              <div className="bg-gray-100 p-3 rounded-md font-mono text-xs">
                Question(3 spaces)Option A(2 spaces)Option B(2 spaces)Option C(2 spaces)Option D(3 spaces)Correct Answer
              </div>
              <p><strong>Example:</strong></p>
              <div className="bg-gray-100 p-3 rounded-md font-mono text-xs">
                हाल ही में कौन एलन मस्क को पीछे छोड़कर 393 बिलियन डॉलर की संपत्ति के साथ दुनिया के सबसे अमीर व्यक्ति बन गए हैं?   लैरी एलिसन  जेफ बेजोस  वॉरेन बफेट  मुकेश अंबानी   लैरी एलिसन
              </div>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Use exactly 3 spaces between question and first option</li>
                <li>Use exactly 2 spaces between options</li>
                <li>Use 3 or more spaces between last option and correct answer</li>
                <li>Each question should be on a separate line</li>
                <li>Duplicate questions will be automatically removed</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
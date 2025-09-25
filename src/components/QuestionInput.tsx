import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Upload, AlertTriangle } from 'lucide-react';
import { QuestionBox } from '../types/question';
import { parseQuestions } from '../utils/questionParser';

interface QuestionInputProps {
  box: QuestionBox;
  index: number;
  onUpdate: (id: string, updates: Partial<QuestionBox>) => void;
  onAddNew: () => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
}

export default function QuestionInput({ 
  box, 
  index, 
  onUpdate, 
  onAddNew, 
  onRemove, 
  canRemove 
}: QuestionInputProps) {
  const [isValidating, setIsValidating] = useState(false);

  const handleContentChange = (content: string) => {
    onUpdate(box.id, { 
      content, 
      isValid: true, 
      error: undefined,
      questions: []
    });
  };

  const handleValidate = () => {
    if (!box.content.trim()) {
      triggerVibration();
      onUpdate(box.id, {
        isValid: false,
        error: 'Please enter some questions',
        questions: []
      });
      return;
    }

    setIsValidating(true);
    
    try {
      const results = parseQuestions(box.content);
      const errors = results.filter(r => !r.isValid);
      const validQuestions = results.filter(r => r.isValid && r.question).map(r => r.question!);
      
      if (errors.length > 0) {
        triggerVibration();
        onUpdate(box.id, {
          isValid: false,
          error: `Format errors found:\n${errors.map(e => e.error).join('\n')}`,
          questions: validQuestions
        });
      } else {
        onUpdate(box.id, {
          isValid: true,
          error: undefined,
          questions: validQuestions
        });
      }
    } catch (error) {
      triggerVibration();
      onUpdate(box.id, {
        isValid: false,
        error: `Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        questions: []
      });
    }
    
    setIsValidating(false);
  };

  const triggerVibration = () => {
    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }
  };

  return (
    <Card className={`mb-6 ${!box.isValid && box.error ? 'border-red-500 animate-pulse' : ''}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-lg">
          <span>Question Box {index + 1}</span>
          {canRemove && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemove(box.id)}
              className="text-red-500 hover:text-red-700"
            >
              Remove
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Textarea
            placeholder="Enter questions in the specified format:
Question   Option A  Option B  Option C  Option D   Correct Answer

Example:
हाल ही में कौन एलन मस्क को पीछे छोड़कर 393 बिलियन डॉलर की संपत्ति के साथ दुनिया के सबसे अमीर व्यक्ति बन गए हैं?   लैरी एलिसन  जेफ बेजोस  वॉरेन बफेट  मुकेश अंबानी   लैरी एलिसन"
            value={box.content}
            onChange={(e) => handleContentChange(e.target.value)}
            className="min-h-[200px] font-mono text-sm"
            rows={10}
          />
        </div>

        {box.error && (
          <div className="flex items-start space-x-2 p-3 bg-red-50 border border-red-200 rounded-md">
            <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-red-700 whitespace-pre-line">{box.error}</div>
          </div>
        )}

        {box.isValid && box.questions.length > 0 && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-md">
            <div className="text-sm text-green-700">
              ✅ Successfully parsed {box.questions.length} question{box.questions.length !== 1 ? 's' : ''}
            </div>
          </div>
        )}

        <div className="flex space-x-3">
          <Button
            onClick={handleValidate}
            disabled={isValidating}
            className="flex items-center space-x-2"
          >
            <Upload className="h-4 w-4" />
            <span>{isValidating ? 'Validating...' : 'Confirm Upload'}</span>
          </Button>
          
          <Button
            onClick={onAddNew}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Box</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
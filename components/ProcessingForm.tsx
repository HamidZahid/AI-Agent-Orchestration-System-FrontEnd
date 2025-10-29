"use client"

import { useState, forwardRef, useImperativeHandle } from 'react';
import { useProcessText } from '@/hooks/useProcessText';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

const MIN_CHARS = 10;
const MAX_CHARS = 10000; // Updated from API.md

export interface ProcessingFormRef {
  setText: (text: string) => void;
}

export const ProcessingForm = forwardRef<ProcessingFormRef>((props, ref) => {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'sequential' | 'parallel'>('sequential');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  
  const { submit, loading, polling } = useProcessText();

  useImperativeHandle(ref, () => ({
    setText: (newText: string) => {
      setText(newText);
    },
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (text.trim().length < MIN_CHARS) {
      return;
    }

    try {
      await submit({
        text: text.trim(),
        orchestration_mode: mode,
        ...(webhookUrl && { webhook_url: webhookUrl }),
        ...(webhookSecret && { webhook_secret: webhookSecret }),
      });
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const charCount = text.length;
  const isInvalid = charCount > 0 && charCount < MIN_CHARS;
  const isValid = charCount >= MIN_CHARS && charCount <= MAX_CHARS;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Process Text with AI Agents</CardTitle>
        <CardDescription>
          Enter text to analyze with Summarizer, Sentiment Analysis, and Entity Extraction agents
          (10-10,000 characters)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="text" className="text-sm font-medium">
                Text Input
              </label>
              <span
                className={`text-xs ${
                  charCount > MAX_CHARS
                    ? 'text-destructive'
                    : isValid
                    ? 'text-muted-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                {charCount} / {MAX_CHARS} characters
                {charCount > 0 && charCount < MIN_CHARS && (
                  <span className="ml-1 text-destructive">
                    (min {MIN_CHARS} required)
                  </span>
                )}
              </span>
            </div>
            <Textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to process (minimum 10 characters, maximum 10,000 characters)..."
              className={`min-h-[150px] resize-y ${
                charCount > MAX_CHARS || isInvalid
                  ? 'border-destructive focus-visible:ring-destructive'
                  : ''
              }`}
              disabled={loading || polling}
              maxLength={MAX_CHARS}
            />
            {isInvalid && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span>Text must be at least {MIN_CHARS} characters long.</span>
              </div>
            )}
            {charCount > MAX_CHARS && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span>Text exceeds maximum length of {MAX_CHARS} characters.</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="mode" className="text-sm font-medium">
              Orchestration Mode
            </label>
            <Select
              value={mode}
              onValueChange={(value) => setMode(value as 'sequential' | 'parallel')}
              disabled={loading || polling}
            >
              <SelectTrigger id="mode">
                <SelectValue placeholder="Select mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sequential">Sequential</SelectItem>
                <SelectItem value="parallel">Parallel</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {mode === 'sequential'
                ? 'Agents will run one after another'
                : 'Agents will run simultaneously'}
            </p>
          </div>

          {/* Advanced Options (Webhooks) */}
          <div className="space-y-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full justify-between"
            >
              <span className="text-sm">Advanced Options (Webhooks)</span>
              {showAdvanced ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
            
            {showAdvanced && (
              <div className="space-y-3 rounded-md border p-3">
                <div className="space-y-2">
                  <label htmlFor="webhook_url" className="text-sm font-medium">
                    Webhook URL (Optional)
                  </label>
                  <Input
                    id="webhook_url"
                    type="url"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://your-app.com/webhook/callback"
                    disabled={loading || polling}
                  />
                  <p className="text-xs text-muted-foreground">
                    Receive a callback when processing completes
                  </p>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="webhook_secret" className="text-sm font-medium">
                    Webhook Secret (Optional)
                  </label>
                  <Input
                    id="webhook_secret"
                    type="password"
                    value={webhookSecret}
                    onChange={(e) => setWebhookSecret(e.target.value)}
                    placeholder="Your webhook secret"
                    disabled={loading || polling}
                  />
                  <p className="text-xs text-muted-foreground">
                    Used to verify webhook signature
                  </p>
                </div>
              </div>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={!isValid || loading || polling || charCount === 0}
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Submitting...
              </>
            ) : polling ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Processing... (polling for result)
              </>
            ) : (
              'Process Text'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
});

ProcessingForm.displayName = 'ProcessingForm';

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const CalComApiKeyModal = ({ open, onClose, onSave }) => {
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSave = async () => {
    setLoading(true);
    try {
      await onSave(apiKey);
      setApiKey('');
      onClose();
    } catch (err) {
      // Error is handled in the parent component's toast
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Connect Cal.com</CardTitle>
          <CardDescription>
            Enter your Cal.com API key to connect your account. You can find your
            API key in your Cal.com settings under the "Developer" section.
            <a 
              href="https://app.cal.com/settings/developer/api-keys" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline ml-1"
            >
              Find your key here.
            </a>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid w-full items-center gap-1.5">
            <Input
              id="calcom-api-key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste your API key here"
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Button onClick={onClose} disabled={loading} variant="outline">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading || !apiKey}>
            {loading ? 'Connecting...' : 'Connect'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default CalComApiKeyModal; 
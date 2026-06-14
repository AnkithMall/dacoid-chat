import React, { useEffect, useState } from 'react';
import { Button, Input } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import axios from 'axios';

const ChatbotForm = () => {
  const [webhook, setWebhook] = useState(null);
  const [showWebhookUrl, setShowWebhookUrl] = useState(false);

  const fetchWebhook = async () => {
    if (!session.selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No account selected",
      });
      return;
    }

    try {
      const response = await axios.get('/webhook/list', {
        params: {
          account: session.selectedAccount.account_id
        }
      });
      
      if (response.data.length === 0) {
        await createWebhook();
      } else {
        setWebhook(response.data[0]);
      }
    } catch (error) {
      console.log("error object in webhook", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.response?.data?.message || "Failed to fetch webhook",
      });
    }
  };

  const createWebhook = async () => {
    if (!session.selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No account selected",
      });
      return;
    }

    try {
      const response = await axios.post('/webhook/create', {}, {
        params: {
          account: session.selectedAccount.account_id
        }
      });
      setWebhook(response.data);
      toast({
        title: "Success",
        description: "Webhook created successfully",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.response?.data?.message || "Failed to create webhook",
      });
    }
  };

  useEffect(() => {
    if (session.selectedAccount?.account_id) {
      fetchWebhook();
    }
  }, [session.selectedAccount]);

  const copyWebhookUrl = (url) => {
    const backendUrl = import.meta.env.VITE_BASE_URL_BACKEND_SERVER || 'http://localhost:3000';
    const fullUrl = `${backendUrl}${url}`;
    navigator.clipboard.writeText(fullUrl);
    toast({
      title: "Success",
      description: "Webhook URL copied to clipboard",
    });
  };

  const handleShowWebhookUrl = async () => {
    if (!webhook) {
      await fetchWebhook();
    }
    setShowWebhookUrl(!showWebhookUrl);
  };

  return (
    <div>
      {/* ... existing code ... */}
      {field.name === 'url' && webhook && (
        <div className="mt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleShowWebhookUrl}
            className="w-full mb-2"
          >
            {showWebhookUrl ? "Hide the test webhook URL." : "Reveal the test webhook URL."}
          </Button>
          {showWebhookUrl && webhook && (
            <div className="border rounded-lg p-3 bg-gray-50">
              <span className="text-[#667085] text-sm block mb-2">Webhook URL</span>
              <div className="flex gap-2">
                <Input
                  className="bg-white"
                  value={`${import.meta.env.VITE_BASE_URL_BACKEND_SERVER}${webhook.url}`}
                  readOnly
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyWebhookUrl(webhook.url)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
      {/* ... existing code ... */}
    </div>
  );
};

export default ChatbotForm; 
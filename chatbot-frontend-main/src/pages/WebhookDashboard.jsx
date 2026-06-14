import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import axios from "@/api/axios";
import { useAuth } from "@/components/AuthProvider";
import { Copy, RefreshCw, Clock, Globe, Code, FileJson, Activity, Zap, CheckCircle2 } from "lucide-react";

const WebhookDashboard = () => {
  const [webhook, setWebhook] = useState(null);
  const [webhookData, setWebhookData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const session = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (session.selectedAccount?.account_id) {
      fetchWebhook();
    }
  }, [session.selectedAccount]);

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
      setLoading(true);
      const response = await axios.get('/webhook/list', {
        params: {
          account: session.selectedAccount.account_id
        }
      });
      
      if (response.data.length === 0) {
        await createWebhook();
      } else {
        setWebhook(response.data[0]);
        await fetchWebhookData();
      }
    } catch (error) {
      console.log("error object in webhook", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.response?.data?.message || "Failed to fetch webhook",
      });
    } finally {
      setLoading(false);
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

  const fetchWebhookData = async () => {
    if (!webhook?.webhookId) return;

    try {
      setRefreshing(true);
      const response = await axios.get(`/webhook/data/${webhook.webhookId}`, {
        params: {
          account: session.selectedAccount.account_id
        }
      });
      setWebhookData(response.data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.response?.data?.message || "Failed to fetch webhook data",
      });
    } finally {
      setRefreshing(false);
    }
  };

  const copyWebhookUrl = (url) => {
    const backendUrl = import.meta.env.VITE_BASE_URL_BACKEND_SERVER || 'http://localhost:3000';
    const fullUrl = `${backendUrl}${url}`;
    navigator.clipboard.writeText(fullUrl);
    toast({
      title: "Success",
      description: "Webhook URL copied to clipboard",
    });
  };

  if (!session.selectedAccount?.account_id) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex flex-col items-center justify-center h-[50vh]">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No Account Selected</h2>
          <p className="text-gray-500">Please select an account to view webhook</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-y-auto bg-gray-50">
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Webhook Dashboard</h1>
            <p className="text-sm text-gray-500">Monitor and manage your webhook integration</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyWebhookUrl(webhook?.url)}
              className="flex items-center gap-2"
              disabled={!webhook}
            >
              <Copy className="h-4 w-4" />
              Copy URL
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchWebhookData}
              disabled={refreshing || !webhook}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
          </div>
        ) : webhook ? (
          <div className="space-y-6">
            {/* Webhook URL */}
            <Card className="p-6 bg-white shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Code className="h-5 w-5 text-blue-500" />
                <h2 className="text-lg font-semibold">Webhook URL</h2>
              </div>
              <div className="bg-gray-50 p-4 rounded-md">
                <code className="text-sm break-all">{`${import.meta.env.VITE_BASE_URL_BACKEND_SERVER}${webhook?.url}` || webhook.fullUrl}</code>
              </div>
            </Card>

            {/* Payload Data */}
            {webhookData ? (
              <Card className="p-6 bg-white shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <FileJson className="h-5 w-5 text-orange-500" />
                  <h2 className="text-lg font-semibold">Latest Payload</h2>
                  <span className="text-sm text-gray-500 ml-2">
                    {new Date(webhookData.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  <pre className="bg-gray-50 p-4 rounded-md text-sm">
                    {JSON.stringify(webhookData.payload, null, 2)}
                  </pre>
                </div>
              </Card>
            ) : (
              <Card className="p-8 bg-white shadow-sm">
                <div className="text-center text-gray-500">
                  <p className="mb-2">No data received yet</p>
                  <p className="text-sm">Send a request to your webhook URL to see data here</p>
                </div>
              </Card>
            )}
          </div>
        ) : (
          <Card className="p-8 bg-white shadow-sm">
            <div className="text-center text-gray-500">
              <p className="mb-2">No webhook found</p>
              <p className="text-sm">Please refresh the page to create a new webhook</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default WebhookDashboard; 
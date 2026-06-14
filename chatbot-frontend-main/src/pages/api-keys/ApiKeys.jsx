import React, { useState, useEffect } from "react";
import { useAuth } from "../../components/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Copy, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import axios from "@/api/axios";

function ApiKeys() {
  const { user, selectedAccount } = useAuth();
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyDescription, setNewKeyDescription] = useState("");

  const fetchApiKeys = async () => {
    if (!user?.access_token) {
      setError("No authentication token available");
      return;
    }

    try {
      console.log("Fetching API keys...");
      const response = await axios.get("/api-key-management", {
        headers: {
          Authorization: `Bearer ${user.access_token}`
        },
        params: {
          userId: user.user?.id,
          accountId: selectedAccount?.account_id
        }
      });

      console.log("API keys data:", response.data);
      setApiKeys(response.data);
    } catch (err) {
      console.error("Error fetching API keys:", err);
      setError(err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    if (user && selectedAccount) {
      fetchApiKeys();
    }
  }, [user, selectedAccount]);

  const generateApiKey = async () => {
    if (!newKeyName.trim()) {
      toast({
        title: "Error",
        description: "Please provide a name for the API key",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post("/api-key-management", 
        {
          name: newKeyName,
          description: newKeyDescription,
          userId: user.user?.id,
          accountId: selectedAccount?.account_id
        },
        {
          headers: {
            Authorization: `Bearer ${user.access_token}`
          }
        }
      );
      
      setApiKeys([...apiKeys, response.data]);
      setNewKeyName("");
      setNewKeyDescription("");
      toast({
        title: "Success",
        description: "API key generated successfully"
      });
    } catch (err) {
      console.error("Error generating API key:", err);
      setError(err.response?.data?.message || err.message);
      toast({
        title: "Error",
        description: "Failed to generate API key",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteApiKey = async (key) => {
    try {
      await axios.delete(`/api-key-management/${key}`, {
        headers: {
          Authorization: `Bearer ${user.access_token}`
        },
        params: {
          userId: user.user?.id
        }
      });
      
      setApiKeys(apiKeys.filter(k => k.key !== key));
      toast({
        title: "Success",
        description: "API key deleted successfully"
      });
    } catch (err) {
      console.error("Error deleting API key:", err);
      setError(err.response?.data?.message || err.message);
      toast({
        title: "Error",
        description: "Failed to delete API key",
        variant: "destructive"
      });
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Success",
      description: "API key copied to clipboard"
    });
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">API Keys Management</h1>
      
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Generate New API Key</CardTitle>
          <CardDescription>
            Create a new API key to access the integration API
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="keyName">Key Name</Label>
              <Input
                id="keyName"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="Enter a name for your API key"
              />
            </div>
            <div>
              <Label htmlFor="keyDescription">Description (Optional)</Label>
              <Input
                id="keyDescription"
                value={newKeyDescription}
                onChange={(e) => setNewKeyDescription(e.target.value)}
                placeholder="Enter a description for your API key"
              />
            </div>
            <Button 
              onClick={generateApiKey} 
              disabled={loading}
              className="w-full"
            >
              {loading ? "Generating..." : "Generate API Key"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your API Keys</h2>
        {apiKeys.map((apiKey) => (
          <Card key={apiKey.key}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium">{apiKey.name}</h3>
                  {apiKey.description && (
                    <p className="text-sm text-gray-500 mt-1">{apiKey.description}</p>
                  )}
                  <div className="mt-2 flex items-center space-x-2">
                    <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                      {apiKey.key}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyToClipboard(apiKey.key)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteApiKey(apiKey.key)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {error && (
        <Alert variant="destructive" className="mt-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}

export default ApiKeys; 
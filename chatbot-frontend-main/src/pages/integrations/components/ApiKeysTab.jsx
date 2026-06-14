import React, { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import api from "@/api/axios";

const ApiKeysTab = ({ accountId, accessToken, onError }) => {
  const [loading, setLoading] = useState(false);
  const [apiKeys, setApiKeys] = useState([]);
  const [assistants, setAssistants] = useState([]);
  const [selectedAssistantId, setSelectedAssistantId] = useState("");
  const [openaiKey, setOpenaiKey] = useState("");
  const [formError, setFormError] = useState("");

  // Fetch assistants and API keys
  const fetchData = useCallback(async () => {
    if (!accountId) return;
    setLoading(true);
    try {
      // Fetch assistants
      const assistantsResponse = await api.get(`/bot/${accountId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      console.log("ASsts ",assistantsResponse,accountId)
      setAssistants(assistantsResponse.data.assistants || []);
      if (assistantsResponse.data.assistants?.length > 0) {
        setSelectedAssistantId(assistantsResponse.data.assistants[0].id);
      }

      // Fetch API keys
    //   const keysResponse = await api.get(`/bot/${accountId}`, {
    //     headers: {
    //       Authorization: `Bearer ${accessToken}`,
    //       "Content-Type": "application/json",
    //     },
    //   });
      //setApiKeys(keysResponse.data.apiKeys || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      onError("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, [accountId, accessToken, onError]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle generating a new API key
  const handleGenerateKey = useCallback(async () => {
    if (!selectedAssistantId) {
      setFormError("Please select an assistant");
      return;
    }
    if (!openaiKey) {
      setFormError("Please provide an OpenAI key");
      return;
    }
    setFormError("");
    setLoading(true);
    try {
      const response = await api.post(
        `/integrations/${accountId}/api-keys`,
        {
          assistant_id: selectedAssistantId,
          openai_key: openaiKey,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("New API Key:", response.data);
      setApiKeys((prev) => [...prev, response.data.apiKey]); // Assuming response contains the new key
      setOpenaiKey(""); // Clear input after success
    } catch (error) {
      console.error("Error generating API key:", error);
      onError("Failed to generate API key");
    } finally {
      setLoading(false);
    }
  }, [accountId, accessToken, selectedAssistantId, openaiKey, onError]);

  return (
    <div className="mt-6">
      <div className="flex justify-between border-b pb-4">
        <div>
          <span className="pb-2">API Keys</span>
          <p className="text-gray-500 text-sm">
            Manage your API keys for integrations. Select an assistant and provide an OpenAI key to generate a new key.
          </p>
        </div>
        <Button
          onClick={handleGenerateKey}
          disabled={loading}
          className="bg-white border border-gray-300 text-gray-900 hover:bg-gray-50"
        >
          {loading ? "Generating..." : "Generate New Key"}
        </Button>
      </div>

      {/* Form for Assistant Selection and OpenAI Key */}
      <div className="py-4 border-b">
        <div className="grid gap-4">
          <div className="flex items-center space-x-4">
            <label className="w-1/3 text-sm font-medium">Select Assistant</label>
            <Select
              value={selectedAssistantId}
              onValueChange={setSelectedAssistantId}
              disabled={loading || assistants.length === 0}
            >
              <SelectTrigger className="w-[300px]">
                <SelectValue placeholder="Select an assistant" />
              </SelectTrigger>
              <SelectContent>
                {assistants.map((assistant) => (
                  <SelectItem key={assistant.id} value={assistant.id}>
                    {assistant.name || assistant.id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center space-x-4">
            <label className="w-1/3 text-sm font-medium">OpenAI Key</label>
            <Input
              type="password"
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              placeholder="Enter your OpenAI API key"
              className="w-[300px]"
              disabled={loading}
            />
          </div>
          {formError && <p className="text-red-500 text-sm">{formError}</p>}
        </div>
      </div>

      <div className="py-4 border-b">
        <div className="grid gap-4">
          {apiKeys.length > 0 ? (
            apiKeys.map((key, index) => (
              <div key={index} className="flex items-center space-x-4">
                <Input value={key} className="max-w-lg" disabled readOnly />
                <Button variant="ghost" disabled={loading} className="hover:bg-gray-100">
                  Regenerate
                </Button>
                <Button variant="ghost" disabled={loading} className="hover:bg-gray-100">
                  Delete
                </Button>
              </div>
            ))
          ) : (
            <p className="text-gray-500">No API keys generated yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApiKeysTab;
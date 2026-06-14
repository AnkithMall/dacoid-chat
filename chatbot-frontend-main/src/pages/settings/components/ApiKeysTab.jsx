import React, { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Eye, EyeOff, Trash, XCircle } from "lucide-react"; // Import icons
import api from "@/api/axios";
import { useToast } from "@/hooks/use-toast";

const ApiKeysTab = ({ accountId, accessToken, onError, isapikeyset, apikey, keyType }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [accountApiKey, setAccountApiKey] = useState(""); // State for account-level API key
  const [formError, setFormError] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };


    // 🔄 Fetch API key when provider changes
  useEffect(() => {
    const fetchApiKey = async () => {
      setLoading(true);
      try {
        const res = await api.get(
          `/settings/${accountId}/account-api-key/${keyType}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
        console.log("This is the response from backend for api keys",res);
        
        setAccountApiKey(res.data?.apiKey || "");
        setFormError("");
      } catch (err) {
        setAccountApiKey(""); // Clear if not found
        console.error("Error fetching API key:", err);
      } finally {
        setLoading(false);
      }
    };

    if (keyType) fetchApiKey();
  }, [keyType, accountId, accessToken]);

  const saveAccountApiKey = useCallback(async () => {
    if (!accountApiKey?.trim()) {
      setFormError("Account-level API key is required");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post(
        `/settings/${accountId}/account-api-key/${keyType}`,
        { account_api_key: accountApiKey },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("Account Level API ", res);
      setFormError("");
      toast({
        title: "Success",
        description: "Account API key saved successfully",
        variant: "default",
        icon: <Check className="h-5 w-5 text-green-600" />,
      });
      onError("Account API key saved successfully");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save account API key",
        variant: "destructive",
        icon: <XCircle className="h-5 w-5 text-red-600" />,
      });
      console.error("Error saving account API key:", error);
      onError("Failed to save account API key");
    } finally {
      setLoading(false);
    }
  }, [accountApiKey, accountId, accessToken, onError]);

  const deleteApiKey = async () => {
    console.log("Delete started")
    setLoading(true);
    try {
      const res = await api.delete(
        `/settings/${accountId}/account-api-key/${keyType}`, // Correct DELETE endpoint
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
    console.log("Delete response",res)

    setAccountApiKey("");

      toast({
        title: "Success",
        description: "Account API key deleted successfully",
        variant: "default",
        icon: <Check className="h-5 w-5 text-green-600" />,
      });
      console.log("API key deleted successfully:", res);
      setFormError("");
      onError("Account API key deleted successfully");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete account API key",
        variant: "destructive",
        icon: <XCircle className="h-5 w-5 text-red-600" />,
      });
      console.error("Error deleting account API key:", error);
      onError("Failed to delete account API key");
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <div className="mt-6">
      <div className="py-4 border-b">
        <div className="grid gap-4 max-w-4xl">
          <div className="flex items-center space-x-4">
            <label className="w-1/3 text-sm font-medium">Account API Key (Required)</label>
            <div className="flex items-center space-x-2 relative">
              <Input
                type={isPasswordVisible ? "text" : "password"}
                value={accountApiKey ?? ""}
                onChange={(e) => setAccountApiKey(e.target.value)}
                placeholder="Enter account-level API key"
                className="w-[300px]"
                disabled={loading}
                required
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={togglePasswordVisibility}
              >
                {isPasswordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button type="button" variant="destructive" size="sm" onClick={deleteApiKey}>
                <Trash className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              onClick={saveAccountApiKey}
              disabled={loading || !accountApiKey?.trim()}
              className="bg-white border border-gray-300 text-gray-900 hover:bg-gray-50"
            >
              {loading ? "Saving..." : "Save Account API Key"}
            </Button>
          </div>
        </div>
        {formError && <p className="text-red-500 text-sm">{formError}</p>}
      </div>
    </div>
  );
};

export default ApiKeysTab;

import React, { useState, useEffect, useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "../../components/AuthProvider";
import { useNavigate, useLocation } from "react-router-dom";
import ApiKeysTab from "./components/ApiKeysTab";

function Integrations() {
  const [error, setError] = useState("");
  const { user, selectedAccount, setSelectedAccount, accounts } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);

  // Sync selected account with URL on mount
  useEffect(() => {
    let isMounted = true;

    const syncAccountWithUrl = () => {
      const accountId = searchParams.get("account");
      let newAccount = selectedAccount;

      if (accountId) {
        newAccount = accounts.find((acc) => acc.account_id === accountId) || null;
      } else if (accounts.length > 0) {
        newAccount = selectedAccount || accounts[0];
      }

      if (newAccount && (!selectedAccount || newAccount.account_id !== selectedAccount.account_id)) {
        if (isMounted) setSelectedAccount(newAccount);
        searchParams.set("account", newAccount.account_id);
        navigate(`${location.pathname}?${searchParams.toString()}`, { replace: true });
      } else if (!newAccount && accounts.length > 0) {
        const defaultAccount = accounts[0];
        if (isMounted) setSelectedAccount(defaultAccount);
        searchParams.set("account", defaultAccount.account_id);
        navigate(`${location.pathname}?${searchParams.toString()}`, { replace: true });
      }
    };

    syncAccountWithUrl();

    // Cleanup to prevent state updates on unmounted component
    return () => {
      isMounted = false;
    };
  }, [accounts, selectedAccount, searchParams, navigate, location.pathname]);

  return (
    <div className="flex-1 p-6">
      <div className="pb-4 text-lg font-medium">Integrations</div>

      <Tabs defaultValue="api-keys">
        <TabsList className="bg-gray-50">
          <TabsTrigger
            value="api-keys"
            className="text-base data-[state=active]:bg-blue-50 data-[state=active]:shadow-none data-[state=active]:text-blue-700 px-4 py-2"
          >
            Api Keys
          </TabsTrigger>
        </TabsList>

        <TabsContent value="api-keys" className="w-full">
          <ApiKeysTab
            accountId={selectedAccount?.account_id}
            accessToken={user.access_token}
            onError={(errorMessage) => setError(errorMessage)}
          />
        </TabsContent>
      </Tabs>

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

export default Integrations;
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../components/AuthProvider";

import { useToast } from "@/hooks/use-toast"

  
const useTokenLimit = (account_id=null) => {
  
    const {toast} = useToast();
    const { selectedAccount } = useAuth();
    console.log("Selected Account",selectedAccount);
    
    const [creditCount, setCreditCount] = useState(0);
    const [isLimitReached, setIsLimitReached] = useState(false);
    const [currentAccountId, setCurrentAccountId] = useState(account_id || selectedAccount?.account_id);
    
    useEffect(() => {
      const fetchCredits = async () => {
        if (!currentAccountId) return;

        try {
          let { data, error } = await supabase
            .rpc('get_user_account', {
              p_user_id: currentAccountId
            });
          
          if (error) {
            console.error("Error fetching account data:", error);
            toast({
              variant: "destructive",
              title: "Error",
              description: "Failed to fetch account credits",
            });
            setCreditCount(0);
          } else if (data) {
            setCreditCount(data?.credit_count || 0);
          } else {
             console.warn("No account data received for account_id:", currentAccountId);
             setCreditCount(0);
          }
        } catch (error) {
           console.error("Exception fetching account data:", error);
           toast({
              variant: "destructive",
              title: "Error",
              description: "An unexpected error occurred while fetching credits",
            });
            setCreditCount(0);
        }
      };
  
      fetchCredits();

    }, [currentAccountId, toast]);

    useEffect(() => {
        setCurrentAccountId(account_id || selectedAccount?.account_id);
    }, [account_id, selectedAccount]);


    useEffect(() => {
        setIsLimitReached(creditCount <= 0);
      }, [creditCount]);

  return { creditCount, isLimitReached };
};

export default useTokenLimit;

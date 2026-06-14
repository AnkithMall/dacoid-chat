// src/components/AuthProvider.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/supabaseClient';
import { setAuthTokenGetter } from '@/api/axios';

// Create the context
export const AuthContext = createContext();

// AuthProvider component that will wrap your app
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [accounts, setAccounts] = useState([]);

  const searchParams = new URLSearchParams(location.search);
  const selectOrganizationHandler = (organization_id) => {
    const selectedOrganization = accounts.find(account => account.account_id === organization_id);
    setSelectedAccount(selectedOrganization);
  };

  // Set up the token getter for axios
  useEffect(() => {
    setAuthTokenGetter(() => user?.access_token || null);
  }, [user]);

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Session error:', error);
          setUser(null);
        } else {
          console.log('Session retrieved:', session);
          setUser(session || null);
        }
      } catch (err) {
        console.error('Failed to get session:', err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(async () => {
        console.log('Auth state change:', _event, session);

        if (_event === 'SIGNED_OUT') {
          setUser(null);
          setSelectedAccount(null);
          setAccounts([]);
        } else if (_event === 'SIGNED_IN' || _event === 'TOKEN_REFRESHED') {
          console.log('Session refreshing..');
          const { data: refreshedSession, error } = await supabase.auth.getSession();
          console.log('Session refreshed');
          if (error || !refreshedSession?.session) {
            console.error('Error refreshing session:', error);
            setUser(null);
            setSelectedAccount(null);
            setAccounts([]);
          } else {
            setUser(refreshedSession.session);
          }
        }
        setLoading(false);
      }, 0)
    });

    return () => {
      if (authListener?.subscription) {
        console.log('Cleaning up auth listener');
        authListener.subscription.unsubscribe();
      }
    };
  }, []);

  // Fetch accounts from Supabase and set default account
  useEffect(() => {
    if (!user) return;
    const fetchAccounts = async () => {
      const { data, error } = await supabase.rpc('get_accounts');
      if (error) console.error(error);
      else {
        console.log("accounts data ", data);

        setAccounts(data);

        const accountIdFromUrl = searchParams.get('account');

        if (accountIdFromUrl) {
          const initialAccount = data.find(account => account.account_id === accountIdFromUrl);
          setSelectedAccount(initialAccount);
        } else {
          setSelectedAccount(data.find(account => account.personal_account));
        }
        // setSelectedAccount(data.find(account => account.personal_account));
      }
    };

    if (user) fetchAccounts();
  }, [user]);
  // Initial account selection based on URL params

  useEffect(() => {
    const accountIdFromUrl = searchParams.get('account');
    const initialAccount = accounts.find(account => account.account_id === accountIdFromUrl);

    if (initialAccount) {
      setSelectedAccount(initialAccount);
    } else {
      setSelectedAccount(accounts.find(account => account.personal_account));
    }
  }, [accounts]);

  useEffect(() => {
    console.log("selected account = ", selectedAccount);

  }, [selectedAccount])

  return <AuthContext.Provider value={{ user, setUser, loading, selectedAccount, setSelectedAccount, accounts, selectOrganizationHandler }}>{children}</AuthContext.Provider>;
};

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);
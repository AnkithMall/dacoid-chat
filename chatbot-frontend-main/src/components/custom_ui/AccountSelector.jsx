// src/components/custom_ui/AccountSelector.jsx
import React from 'react';
import { useAuth } from '../AuthProvider';
import { Menubar, MenubarMenu, MenubarTrigger, MenubarItem, MenubarContent } from '@/components/ui/menubar';

const AccountSelector = () => {
  const { accounts, selectedAccount, setSelectedAccount } = useAuth();

  return (
    <Menubar className="bg-inherit border-transparent">
      <MenubarMenu>
        <MenubarTrigger className="bg-gray-700 text-white rounded-md px-4 py-2 hover:bg-gray-600 transition duration-150">
          {selectedAccount ? selectedAccount.name : "Select Account"}
        </MenubarTrigger>
        <MenubarContent className="bg-white shadow-lg rounded-md mt-1 overflow-hidden">
          {accounts.map((account,i) => (
            <MenubarItem
              key={account.account_id}
              onClick={() => setSelectedAccount(account)}
              className={`px-4 py-2 cursor-pointer hover:bg-gray-200 transition ${
                account.account_id === selectedAccount?.account_id ? 'bg-gray-100 font-semibold' : ''
              }`}
            >
              {account.name}
            </MenubarItem>
          ))}
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
};

export default AccountSelector;

import React from 'react';
import Header from './Header';
import { supabase } from '../supabaseClient';
const Layout = ({ Form }) => {
  return (
    <>
      <Header />
      <main className="p-4">
        {Form}
      </main>
    </>
  );
};

export default Layout;

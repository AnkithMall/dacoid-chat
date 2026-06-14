import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "@/components/AuthProvider";
import { Loader2 } from 'lucide-react';

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!loading) {
        if (!user) {
          navigate('/login');
        } else if (!user.user?.user_metadata?.is_super_admin) {
          navigate('/');
        }
        setChecking(false);
      }
    };

    checkAdminStatus();
  }, [user, loading, navigate]);

  if (loading || checking) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  return children;
} 
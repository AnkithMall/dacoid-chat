import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import api from '@/api/axios';
import { Copy, Share2 } from 'lucide-react';

const Referrals = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [referralCode, setReferralCode] = useState('');
  const [referralStats, setReferralStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchReferralCode();
      fetchReferralStats();
    }
  }, [user]);

  const fetchReferralCode = async () => {
    try {
      const response = await api.get('/referrals/code', {
        headers: {
          Authorization: `Bearer ${user.access_token}`,
        },
      });
      setReferralCode(response.data.code);
    } catch (error) {
      console.error('Error fetching referral code:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch referral code",
      });
    }
  };

  const fetchReferralStats = async () => {
    try {
      const response = await api.get('/referrals/stats', {
        headers: {
          Authorization: `Bearer ${user.access_token}`,
        },
      });
      setReferralStats(response.data);
    } catch (error) {
      console.error('Error fetching referral stats:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch referral statistics",
      });
    }
  };

  const copyReferralLink = () => {
    const referralLink = `${window.location.origin}/register?ref=${referralCode}`;
    navigator.clipboard.writeText(referralLink);
    toast({
      title: "Copied!",
      description: "Referral link copied to clipboard",
    });
  };

  const shareReferralLink = async () => {
    const referralLink = `${window.location.origin}/register?ref=${referralCode}`;
    try {
      await navigator.share({
        title: 'Join DacoidChat',
        text: 'Join DacoidChat using my referral link and get started with AI-powered conversations!',
        url: referralLink,
      });
    } catch (error) {
      console.error('Error sharing:', error);
      // Fallback to copying if sharing is not supported
      copyReferralLink();
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Referral Program</h1>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Your Referral Link</CardTitle>
            <CardDescription>
              Share your referral link with friends and earn 1 credit for each successful referral!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex-1 p-2 bg-gray-100 rounded-md">
                  {referralCode ? (
                    <span className="font-mono">{referralCode}</span>
                  ) : (
                    <span className="text-gray-500">Loading...</span>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={copyReferralLink}
                  disabled={!referralCode}
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={shareReferralLink}
                  disabled={!referralCode}
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {referralStats && (
          <Card>
            <CardHeader>
              <CardTitle>Referral Statistics</CardTitle>
              <CardDescription>Track your referral success</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500">Total Referrals</h3>
                  <p className="text-2xl font-bold">{referralStats.total_referrals}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500">Successful Referrals</h3>
                  <p className="text-2xl font-bold">{referralStats.successful_referrals}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-500">Pending Referrals</h3>
                  <p className="text-2xl font-bold">{referralStats.pending_referrals}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Referrals; 
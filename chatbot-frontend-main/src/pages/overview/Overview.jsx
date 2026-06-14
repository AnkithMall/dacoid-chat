import { useAuth } from "../../components/AuthProvider"
import axios from '@/api/axios';
import { useEffect, useState } from "react";
import { useToast } from '@/hooks/use-toast'
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, MessageSquare, Activity } from "lucide-react";

const Overview = () => {
    const { toast } = useToast();
    const [threadCount, setThreadCount] = useState(null);
    const [accountData, setAccountData] = useState(null);
    const { selectedAccount, user, accounts, setSelectedAccount } = useAuth();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);

    useEffect(() => {
        const account_id = searchParams.get("account");
        if (account_id) {
            setSelectedAccount(accounts.find(account => account.account_id === account_id))
        } else {
            if (selectedAccount?.account_id) {
                searchParams.set("account", selectedAccount?.account_id)
            } else {
                setSelectedAccount(accounts[0])
                searchParams.set("account", selectedAccount?.account_id)
            }
        }
    }, [])

    useEffect(() => {
        if (selectedAccount) {
            searchParams.set("account", selectedAccount?.account_id)
            navigate(`${location.pathname}?${searchParams.toString()}`, {
                replace: true,
            });
        }
    }, [selectedAccount])

    const fetchThreadCount = async (account_id) => {
        try {
            const response = await axios.get(`/thread/${account_id}/count`, {
                headers: {
                    'Authorization': `Bearer ${user.access_token}`
                }
            });
            setThreadCount(response.data);
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to fetch thread count",
            })
            console.error(error)
        }
    };

    const fetchAccountData = async (account_id) => {
        try {
            const response = await axios.get(`/credits/${account_id}`, {
                headers: {
                    'Authorization': `Bearer ${user.access_token}`
                }
            });
            setAccountData(response.data);
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to fetch credits",
            });
            console.error(error);
        }
    };

    useEffect(() => {
        if (selectedAccount) {
            fetchThreadCount(selectedAccount.account_id);
            fetchAccountData(selectedAccount.account_id);
        }
    }, [selectedAccount])

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-2xl font-bold mb-6">Overview</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Credits Card */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Available Credits</CardTitle>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{accountData?.credits || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            {selectedAccount?.tier} Plan
                        </p>
                    </CardContent>
                </Card>

                {/* Token Usage Card */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Token Usage</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{accountData?.token || 0}</div>
                        <div className="text-xs text-muted-foreground mt-2">
                        </div>
                    </CardContent>
                </Card>

                {/* Conversations Card */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Conversations</CardTitle>
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{threadCount?.toLocaleString() || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            All time conversations
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Account Info */}
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle className="text-sm font-medium">Account Information</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-medium">Account Name</p>
                            <p className="text-sm text-muted-foreground">{selectedAccount?.name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium">Account ID</p>
                            <p className="text-sm text-muted-foreground">{selectedAccount?.account_id}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default Overview
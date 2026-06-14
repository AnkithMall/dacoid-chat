import React, { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import api from "@/api/axios";

// Initialize Stripe (only if key is configured)
const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

const creditPackages = [
  { amount: 5, credits: 50 },
  { amount: 10, credits: 100 },
  { amount: 20, credits: 200 },
  { amount: 50, credits: 500 },
];

// Payment Form Component
const PaymentForm = ({ amount, onSuccess, onCancel }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Handle Submit triggered");

    if (!stripe || !elements) return;

    console.log("Stripe and Elements are ready");

    setLoading(true);
    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/credits?success=true`,
        },
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to process payment",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!stripe || loading}>
          {loading ? "Processing..." : `Pay $${amount}`}
        </Button>
      </div>
    </form>
  );
};

const Credits = () => {
  const { user, selectedAccount } = useAuth();
  const { toast } = useToast();
  const [loadingPackages, setLoadingPackages] = useState({});
  const [currentCredits, setCurrentCredits] = useState(0);
  const [clientSecret, setClientSecret] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    // Fetch current credits when component mounts
    if (selectedAccount?.account_id) {
      fetchCurrentCredits();
    }
  }, [selectedAccount]);

  const fetchCurrentCredits = async () => {
    try {
      const response = await api.get(`/credits/${selectedAccount.account_id}`, {
        headers: {
          Authorization: `Bearer ${user.access_token}`,
        },
      });
      setCurrentCredits(response.data.credits);
    } catch (error) {
      console.error("Error fetching credits:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch current credits",
      });
    }
  };

  const handlePurchase = async (amount, credits) => {
    if (!selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select an account first",
      });
      return;
    }

    setLoadingPackages((prev) => ({ ...prev, [amount]: true }));
    try {
      // Create payment intent
      const response = await api.post(
        "/stripe/create-payment-intent",
        {
          amount,
          userId: selectedAccount?.account_id,
        },
        {
          headers: {
            Authorization: `Bearer ${user.access_token}`,
          },
        },
      );

      setClientSecret(response.data.clientSecret);
      setSelectedPackage({ amount, credits });
    } catch (error) {
      console.error("Error creating payment intent:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to initiate payment",
      });
    } finally {
      setLoadingPackages((prev) => ({ ...prev, [amount]: false }));
    }
  };

  const handleCancel = () => {
    setClientSecret(null);
    setSelectedPackage(null);
  };

  return (
    <div className="container mx-auto p-6 h-screen overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Buy Credits</h1>

        {/* Credit Info Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Credit System</CardTitle>
            <CardDescription>1 Credit = 10,000 AI tokens</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-lg">
              <p>
                Current Credits:{" "}
                <span className="font-bold">{currentCredits}</span>
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Your remaining Credits will be shown in your dashboard after
                every usage.
              </p>
            </div>
          </CardContent>
        </Card>

        {clientSecret ? (
          stripePromise ? (
            <Card>
              <CardHeader>
                <CardTitle>Complete Payment</CardTitle>
                <CardDescription>
                  Purchase {selectedPackage.credits} credits for $
                  {selectedPackage.amount}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <PaymentForm
                    amount={selectedPackage.amount}
                    onSuccess={() => {
                      setClientSecret(null);
                      setSelectedPackage(null);
                      fetchCurrentCredits();
                    }}
                    onCancel={handleCancel}
                  />
                </Elements>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Payments Not Configured</CardTitle>
                <CardDescription>
                  Stripe is not configured. Please set VITE_STRIPE_PUBLIC_KEY in
                  your environment.
                </CardDescription>
              </CardHeader>
            </Card>
          )
        ) : (
          <>
            {/* Credit Packages */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {creditPackages.map((pkg) => (
                <Card
                  key={pkg.amount}
                  className="hover:shadow-lg transition-shadow"
                >
                  <CardHeader>
                    <CardTitle>${pkg.amount}</CardTitle>
                    <CardDescription>{pkg.credits} Credits</CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Button
                      className="w-full"
                      onClick={() => handlePurchase(pkg.amount, pkg.credits)}
                      disabled={loadingPackages[pkg.amount]}
                    >
                      {loadingPackages[pkg.amount]
                        ? "Processing..."
                        : "Purchase"}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>

            {/* Out of Credits Message */}
            {currentCredits === 0 && (
              <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h3 className="text-lg font-semibold text-yellow-800">
                  You're out of Credits
                </h3>
                <p className="text-yellow-700 mt-2">
                  Please top-up to continue using your chatbot.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Credits;

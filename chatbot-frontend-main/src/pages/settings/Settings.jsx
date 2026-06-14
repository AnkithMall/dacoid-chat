import React, { useState, useEffect, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Check, X } from "lucide-react";
import { RiEyeLine, RiEyeOffLine } from "react-icons/ri";
const PWD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;

const PASSWORD_REQUIREMENTS = [
  { regex: /.{8,24}/, label: "Between 8 and 24 characters" },
  { regex: /[A-Z]/, label: "Contains uppercase letter" },
  { regex: /[a-z]/, label: "Contains lowercase letter" },
  { regex: /[0-9]/, label: "Contains number" },
  { regex: /[!@#$%]/, label: "Contains special character (!@#$%)" },
];
import FileDropZone from "../../components/custom_ui/FileDropZone";
import { useAuth } from "../../components/AuthProvider";
import { supabase } from "@/supabaseClient";
import api from "@/api/axios";
import { handleUploadAndGetUrl } from "../../supabaseClient";
import {useNavigate} from "react-router-dom";
import ApiKeysTab from "./components/ApiKeysTab";

function Settings() {
  const [selectedProvider, setSelectedProvider] = useState("");
  const [providerApiKey, setProviderApiKey] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [accountSettings, setAccountSettings] = useState({
    firstName: "",
    lastName: "",
    email: "",
    avatar:
      "https://img.freepik.com/free-vector/user-circles-set_78370-4704.jpg",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const session = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const navigate = useNavigate();
  const [accountApiKey,setAccountApiKey] = useState(null)

  useEffect(()=>{
    const account_id = searchParams.get("account");
    if(account_id){
      session.setSelectedAccount(session.accounts.find(account=>account.account_id===account_id))
    }else{
      if(session.selectedAccount?.account_id){
        searchParams.set("account",session?.selectedAccount?.account_id)
      }else{
        session.setSelectedAccount(session.accounts[0])
        searchParams.set("account",session.selectedAccount?.account_id)
      }
    }
  },[])
  useEffect(()=>{
    if(session.selectedAccount){
      searchParams.set("account",session.selectedAccount?.account_id)
      navigate(`${location.pathname}?${searchParams.toString()}`, {
        replace: true,
      });
    }
  },[session.selectedAccount])

  const resetPasswordStates = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowValidation(false);
    setErrorMessage("");
  };

  const isPasswordValid = () => {
    return (
      PWD_REGEX.test(newPassword) &&
      newPassword === confirmPassword &&
      currentPassword.length > 0
    );
  };

  const handlePasswordChange = async () => {
    if (!isPasswordValid()) {
      setErrorMessage("Please ensure all password requirements are met");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.user.email,
        password: currentPassword,
      });

      if (verifyError) {
        setErrorMessage("Current password is incorrect");
        setLoading(false);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setErrorMessage(updateError.message || "Failed to update password");
      } else {
        setIsEditing(false);
        resetPasswordStates();
      }
    } catch (err) {
      console.error("Error updating password:", err);
      setErrorMessage("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const { user, selectedAccount } = useAuth();

  useEffect(() => {
    if (selectedAccount) {
      fetchSettings();
    }
  }, [selectedAccount]);

  const fetchSettings = async () => {
    if (!selectedAccount?.account_id) return;

    setLoading(true);
    try {
      // First try to get existing settings
      //console.log("selectedAccount in settings", selectedAccount);
      //console.log("user in settings", user);
      const response = await api.get(
        `/settings/${selectedAccount.account_id}/${selectedAccount.asst_id}`,
        {
          headers: {
            Authorization: `Bearer ${user.access_token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Settings ======> ",response)

      // Find the current user's settings in the agents array
      let userSettings = response.data.agents?.find(
        (agent) => agent.id === user?.user?.id
      );
      if(response.data.openai_api_key){
        setAccountApiKey(response.data.openai_api_key)
      }
      // If no settings exist, create default settings
      if (!userSettings) {
        const createResponse = await api.post(
          `/settings/${selectedAccount.account_id}`,
          {
            agents: [
              {
                id: user?.user?.id,
                name: user?.user?.user_metadata.name,
                avatar:
                  user?.user?.user_metadata.avatar_url ||
                  "https://img.freepik.com/free-vector/user-circles-set_78370-4704.jpg",
                role: selectedAccount.account_role || "user",
              },
            ],
          },
          {
            headers: {
              Authorization: `Bearer ${user.access_token}`,
              "Content-Type": "application/json",
            },
          }
        );
        userSettings = createResponse.data.agents?.[0];
      }

      const [firstName = "", lastName = ""] = (userSettings.name || "").split(
        " "
      );

      setAccountSettings({
        firstName,
        lastName,
        email: user?.user?.email || "",
        avatar: userSettings.avatar || accountSettings.avatar,
      });
      setIsEditing(false);
      setError("");
    } catch (error) {
      console.error("Error fetching settings:", error);
      setError("Failed to fetch settings");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setError("");
    setAvatar(file);

    const reader = new FileReader();
    reader.onload = (event) => {
      setAccountSettings((prev) => ({
        ...prev,
        avatar: event.target.result,
      }));
    };
    reader.readAsDataURL(file);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAccountSettings((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      let avatarUrl = accountSettings.avatar;
      if (avatar) {
        avatarUrl = await handleUploadAndGetUrl(avatar, "account-photos");
      }

      // First try to update existing settings
      try {
        await api.post(
          `/settings/${selectedAccount.account_id}/agent`,
          {
            id: user.user.id,
            name: `${accountSettings.firstName} ${accountSettings.lastName}`.trim(),
            avatar: avatarUrl,
            role: selectedAccount.account_role || "user",
          },
          {
            headers: {
              Authorization: `Bearer ${user.access_token}`,
              "Content-Type": "application/json",
            },
          }
        );
      } catch (updateError) {
        // If update fails, create new settings
        if (updateError.response?.status === 404) {
          await api.post(
            `/settings/${selectedAccount.account_id}`,
            {
              agents: [
                {
                  id: user.user.id,
                  name: `${accountSettings.firstName} ${accountSettings.lastName}`.trim(),
                  avatar: avatarUrl,
                  role: selectedAccount.account_role || "user",
                },
              ],
            },
            {
              headers: {
                Authorization: `Bearer ${user.access_token}`,
                "Content-Type": "application/json",
              },
            }
          );
        } else {
          throw updateError;
        }
      }

      await fetchSettings(); // Refresh data
      setIsEditing(false);
      setError("");
      alert("Settings updated successfully!");
    } catch (error) {
      console.error("Failed to update settings:", error);
      setError("Failed to update settings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-6 h-[calc(100vh-57px)] overflow-y-auto">
      <div className="pb-4 text-lg font-medium">Settings</div>

      <Tabs defaultValue="account">
        <TabsList className="bg-gray-50">
          <TabsTrigger
            value="account"
            className="text-base data-[state=active]:bg-blue-50 data-[state=active]:shadow-none data-[state=active]:text-blue-700 px-4 py-2"
          >
            Account
          </TabsTrigger>
          <TabsTrigger
            className="text-base data-[state=active]:bg-blue-50 data-[state=active]:shadow-none data-[state=active]:text-blue-700 px-4 py-2"
            value="security"
          >
            Security
          </TabsTrigger>
          <TabsTrigger
            className="text-base data-[state=active]:bg-blue-50 data-[state=active]:shadow-none data-[state=active]:text-blue-700 px-4 py-2"
            value="billing"
          >
            Billing
          </TabsTrigger>
          <TabsTrigger
            className="text-base data-[state=active]:bg-blue-50 data-[state=active]:shadow-none data-[state=active]:text-blue-700 px-4 py-2"
            value="api-keys"
          >
            API Keys
          </TabsTrigger>
        </TabsList>

        {/* Account Tab */}
        <TabsContent value="account" className="w-full">
          <div className="mt-6">
            <div className="flex justify-between border-b pb-4">
              <div>
                <span className="pb-2">Personal Info</span>
                <p className="text-gray-500 text-sm">
                  Update your photo and personal details here.
                </p>
              </div>
              <div className="space-x-2">
                {isEditing ? (
                  <>
                    <Button
                      variant="ghost"
                      className="bg-white border"
                      onClick={() => {
                        setIsEditing(false);
                        fetchSettings();
                      }}
                      disabled={loading}
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={loading}>
                      {loading ? "Saving..." : "Save"}
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={() => setIsEditing(true)}
                    className="bg-white border text-gray-900 hover:bg-gray-50"
                  >
                    Edit
                  </Button>
                )}
              </div>
            </div>

            <div className="py-4 border-b">
              <div className="grid grid-cols-3 gap-4 max-w-4xl">
                <span>Name</span>
                <div className="col-span-2 grid grid-cols-2 gap-4">
                  <Input
                    placeholder="First Name"
                    name="firstName"
                    value={accountSettings.firstName}
                    onChange={handleInputChange}
                    className="max-w-lg"
                    disabled={loading || !isEditing}
                  />
                  <Input
                    placeholder="Last Name"
                    name="lastName"
                    value={accountSettings.lastName}
                    onChange={handleInputChange}
                    className="max-w-lg"
                    disabled={loading || !isEditing}
                  />
                </div>
              </div>
            </div>

            <div className="border-b">
              <div className="py-4 flex justify-between max-w-4xl">
                <span>Email</span>
                <Input
                  type="email"
                  name="email"
                  placeholder="example@gmail.com"
                  className="max-w-lg"
                  value={accountSettings.email}
                  onChange={handleInputChange}
                  disabled
                  // disabled={loading || !isEditing}
                />
              </div>
            </div>

            <div className="border-b">
              <div className="py-4 flex justify-between max-w-4xl">
                <div>
                  <span>Your Photo</span>
                  <p className="text-sm text-gray-500">
                    This will be displayed on your profile.
                  </p>
                </div>
                <div className="flex items-center space-x-4">
                  <Avatar>
                    <AvatarImage src={accountSettings.avatar} />
                    <AvatarFallback>OR</AvatarFallback>
                  </Avatar>
                  <div className="">
                    {isEditing && (
                      <FileDropZone
                        onDrop={handleFileChange}
                        disabled={loading || !isEditing}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="py-4 flex justify-between max-w-4xl">
              <span>Role</span>
              <Input
                placeholder={`${selectedAccount?.account_role || "User"}`}
                className="max-w-lg"
                disabled
              />
            </div>
          </div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <div>
            <div className="border-b">
              <div className="py-6 flex justify-between">
                <div>
                  <span>Password</span>
                  {isEditing && (
                    <p className="text-sm text-gray-500">
                      Please enter your current password to change your
                      password.
                    </p>
                  )}
                </div>
                <div className="flex items-center space-x-4">
                  {isEditing ? (
                    <>
                      <Button
                        variant="ghost"
                        className="bg-white border"
                        onClick={() => {
                          setIsEditing(false);
                          resetPasswordStates();
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handlePasswordChange}
                        disabled={loading || !isPasswordValid()}
                      >
                        {loading ? "Updating..." : "Update"}
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={() => setIsEditing(true)}
                      className="bg-white border text-gray-900 hover:bg-gray-50"
                    >
                      Change Password
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="space-y-4">
                <div className="border-b">
                  <div className="py-6 flex justify-between max-w-4xl">
                    <div>
                      <span>Current Password</span>
                    </div>
                    <div className="flex items-center ">
                      <Input
                        className="w-[300px] bg-gray-50"
                        type="password"
                        placeholder="Current Password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-b">
                  <div className="py-6 flex justify-between max-w-4xl">
                    <div>
                      <span>New Password</span>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <Input
                        className="w-[300px] bg-gray-50"
                        type="password"
                        placeholder="New Password"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          setShowValidation(true);
                        }}
                        disabled={!isEditing}
                      />
                      {showValidation && (
                        <div className="text-sm">
                          {PASSWORD_REQUIREMENTS.map((req, index) => (
                            <div
                              key={index}
                              className="flex items-center space-x-2"
                            >
                              {req.regex.test(newPassword) ? (
                                <Check className="h-4 w-4 text-green-500" />
                              ) : (
                                <X className="h-4 w-4 text-red-500" />
                              )}
                              <span
                                className={
                                  req.regex.test(newPassword)
                                    ? "text-green-500"
                                    : "text-red-500"
                                }
                              >
                                {req.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-b">
                  <div className="py-6 flex justify-between max-w-4xl">
                    <div>
                      <span>Confirm Password</span>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <div className="relative w-[300px]">
                        <Input
                          className="w-full bg-gray-50 pr-10"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Confirm Password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          disabled={!isEditing}
                        />
                        <button
                          type="button"
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-md"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                        >
                          {showConfirmPassword ? (
                            <RiEyeOffLine className="h-4 w-4 text-gray-500" />
                          ) : (
                            <RiEyeLine className="h-4 w-4 text-gray-500" />
                          )}
                        </button>
                      </div>
                      {confirmPassword && newPassword !== confirmPassword && (
                        <span className="text-sm text-red-500">
                          Passwords do not match
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {errorMessage && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{errorMessage}</AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </div>
        </TabsContent>

        {/*API Keys */}
        {/* <TabsContent value="api-keys">
           <ApiKeysTab
           accountId={selectedAccount?.account_id}
           accessToken={user.access_token}
           isapikeyset={!!accountApiKey}
           apikey={accountApiKey}
           onError={(errorMessage) => setError(errorMessage)}
           />
        </TabsContent> */}

        <TabsContent value="api-keys">
          <div className="space-y-6">
            <div className="max-w-md">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Provider
            </label>
          <select
            className="w-full border rounded-md p-2 bg-white"
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
          >
            <option value="">Choose a provider</option>
            <option value="openai">openai</option>
            <option value="gemini">gemini</option>
            {/* <option value="azure">azure</option> */}
          </select>
          </div>

          {selectedProvider && (
            <ApiKeysTab
                 accountId={selectedAccount?.account_id}
                 keyType={selectedProvider}
                 accessToken={user.access_token}
                 isapikeyset={!!accountApiKey}
                 apikey={accountApiKey}
                 onError={(errorMessage) => setError(errorMessage)}
                 />
          )}
        </div>
        </TabsContent>

      </Tabs>
    </div>
  );
}

export default Settings;

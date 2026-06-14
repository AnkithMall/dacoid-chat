import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch"
import { useAuth } from "../../components/AuthProvider";
import axios from "@/api/axios";
import { handleUploadAndGetUrl } from "../../supabaseClient";

const BotSettings = ({session,selectedAccount}) => {
  const [botList, setBotList] = useState([]);
  const [selectedBot, setSelectedBot] = useState("");
  const [botPhoto, setBotPhoto] = useState(null);
  const [botPhotoPreview, setBotPhotoPreview] = useState(null);
  const [companyLogo, setCompanyLogo] = useState(null);
  const [companyLogoPreview, setCompanyLogoPreview] = useState(null);
  const [companyName, setCompanyName] = useState("");
  const [colorTheme, setColorTheme] = useState("#007bff");
  const [loading, setLoading] = useState(false);
  const [btnLoad, setBtnLoad] = useState(false);
  const [prevAccount,setPrevAccount] = useState(null) ;
  const [width, setWidth] = useState("300px"); // Default width
  const [maximize, setMaximize] = useState(false); // Toggle state
  //const session = useAuth();

  // Fetch Chatbots
  const fetchChatbots = async () => {
    console.log("Entered ==");
    
    setLoading(true);
    try {
      // /ai-services/openai/assistants
      const response = await axios.get(`/ai-services/openai/assista/${session.selectedAccount.account_id}`, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });
      if (response.status === 200) {
        const botlist = response.data.reverse();
        setBotList(botlist);
        setSelectedBot(botlist[0]?.asst_id);
        fetchBotSettings(botlist[0]?.asst_id); // Fetch settings for the first bot
      }
    } catch (error) {
      console.error("Error fetching chatbots:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Bot Settings
  const fetchBotSettings = async (asst_id) => {
    
    try {
      const response = await axios.get(
        `/settings/${session.selectedAccount.account_id}/${asst_id}`,
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      if (response.status === 200) {
        const settings = response.data.botSetting;
        console.log("Received Bot Settings = ",settings);
        setBotPhotoPreview(settings?.botPhoto || null);
        setCompanyLogoPreview(settings.companyLogo || null);
        setCompanyName(settings.companyName || "");
        setColorTheme(settings.colorTheme || "#007bff");
        setWidth(settings.width || "300px");
        console.log("MAX => ",settings.maximize);
        
        setMaximize(settings.maximize || false);
      }
    } catch (error) {
      console.error("Error fetching bot settings:", error);
    }
  };

  useEffect(() => {
    if(prevAccount !== selectedAccount){
      fetchChatbots();
      setPrevAccount(selectedAccount)
    }
  }, [selectedAccount]);

  const handleFileChange = (e, setFunction, setPreviewFunction) => {
    const file = e.target.files[0];
    if (file) {
      setFunction(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewFunction(reader.result); // Generate preview URL
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveSettings = async () => {
    
    setBtnLoad(true);
    const botPhotoUrl = botPhoto ? await handleUploadAndGetUrl(botPhoto, "bot-photos") : botPhotoPreview;
    const companyLogoUrl = companyLogo ? await handleUploadAndGetUrl(companyLogo, "company-logos") : companyLogoPreview;
    const payload = {
      asst_id: selectedBot,
      botPhoto: botPhotoUrl,
      companyLogo: companyLogoUrl,
      companyName,
      colorTheme,
      width,
      maximize,
    };
    console.log("Payload => ",payload);
    

    try {
      const response = await axios.patch(
        `/settings/${session.selectedAccount.account_id}/bot/${selectedBot}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (response.status === 200) {
        console.log("Bot settings saved successfully ",response);
      }
    } catch (error) {
      console.error("Error saving bot settings:", error);
    }
    setBtnLoad(false);
  };

  const handleWidthChange = (e) => {
    setWidth(e.target.value); // Allow any value while typing
  };
  
  const validateWidth = () => {
    const validUnits = ["px", "%", "vh", "vw"];
    const regex = new RegExp(`^\\d+(?:${validUnits.join("|")})?$`, "i"); // Allows a number followed by an optional unit
    if (!regex.test(width)) {
      alert("Please enter a valid width with units (e.g., 300px, 50%, 100vh, 80vw)");
      setWidth("300px"); // Reset to a default valid value
    }
  };
  
  return (
    <div className="flex justify-center items-center">
      {loading ? (
        <>Loading...</>
      ) : (
        <Card className="w-full max-w-lg h-[80vh] overflow-y-scroll">
          <CardHeader>
            <CardTitle>Edit Embed Bot Settings</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Bot Selector */}
            <div className="mb-3">
              <h3 className="text-lg font-semibold mb-4">Select Bot</h3>
              <Select
                value={selectedBot}
                onValueChange={(value) => {
                  setSelectedBot(value);
                  fetchBotSettings(value);
                }}
                className="mb-4"
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select the Bot" />
                </SelectTrigger>
                <SelectContent>
                  {botList.map((bot) => (
                    <SelectItem key={bot.asst_id} value={bot.asst_id}>
                      {bot.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Label className="block mb-1 mt-4">Bot Image</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, setBotPhoto, setBotPhotoPreview)}
                className="mb-4"
              />
              {botPhotoPreview && (
                <img src={botPhotoPreview} alt="Bot Preview" className="w-24 h-24 mb-4" />
              )}{console.log("bot pic ",botPhotoPreview)}
            </div>

            {/* Company Details */}
            <div className="mb-3">
              <h3 className="text-lg font-semibold mb-4">Company Details</h3>
              <Label className="block mb-1">Company Logo</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, setCompanyLogo, setCompanyLogoPreview)}
                className="mb-4"
              />
              {companyLogoPreview && (
                <img src={companyLogoPreview} alt="Company Logo Preview" className="w-24 h-24 mb-4" />
              )}

              <Label className="block mb-1">Company Name</Label>
              <Input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter company name"
                className="mb-4"
              />
            </div>

            {/* Theme Color Selector */}
            <div className="mb-3">
              <h3 className="text-lg font-semibold mb-4">Bot Theme Color</h3>
              <input
                type="color"
                value={colorTheme}
                onChange={(e) => setColorTheme(e.target.value)}
                className="w-12 h-12 rounded-full cursor-pointer border-none shadow-md"
              />
            </div>

            {/* Width Selector */}
            <div className="mb-3">
              <h3 className="text-lg font-semibold mb-4">Bot Width</h3>
              <Input
                type="text"
                value={width}
                onChange={handleWidthChange}
                onBlur={validateWidth} // Validate when the input loses focus
                placeholder="Enter bot width (e.g., 300px, 50%, 100vh)"
                className="mb-4"
              />
            </div>

            {/* Maximize Toggle */}
            <div className="mb-3 flex items-center gap-4">
              <h3 className="text-lg font-semibold">Maximize</h3>
              <Switch
                checked={maximize}
                onCheckedChange={(value) => setMaximize(value)}
                className="w-12 h-6 rounded-full"
              />
                {maximize ? "On" : "Off"}{console.log("Maximize ",maximize)
                }
            </div>

            <Button
              onClick={handleSaveSettings}
              variant="primary"
              className="w-full mt-4 bg-button_primary text-stone-50 gap-2"
              disabled={btnLoad}
            >
              {btnLoad ? (
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
              ) : (
                <></>
              )}
              Save Settings
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BotSettings;

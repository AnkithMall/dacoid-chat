import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useEffect, useState, useCallback } from "react";
import { UploadCloud, Image, Palette, XCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import axios from "@/api/axios";
import { useToast } from "@/hooks/use-toast";
import { io } from "socket.io-client";

const DEFAULT_AGENT_IMAGES = [
  { name: "Alex", path: "/icons/Dacoid Chat Agents/Dacoid Chat Agents/Alex-min.png" },
  { name: "Emily", path: "/icons/Dacoid Chat Agents/Dacoid Chat Agents/Emily-min.png" },
  { name: "Isabel", path: "/icons/Dacoid Chat Agents/Dacoid Chat Agents/isabel-min.png" },
  { name: "Kate", path: "/icons/Dacoid Chat Agents/Dacoid Chat Agents/kate-min.png" },
  { name: "Lina", path: "/icons/Dacoid Chat Agents/Dacoid Chat Agents/Lina-min.png" },
  { name: "Michelle", path: "/icons/Dacoid Chat Agents/Dacoid Chat Agents/michelle-min.png" },
  { name: "Sophie", path: "/icons/Dacoid Chat Agents/Dacoid Chat Agents/Sophie-min.png" },
  { name: "Zara", path: "/icons/Dacoid Chat Agents/Dacoid Chat Agents/Zara-min.png" },
];

const CustomizeForm = ({
  themeColor,
  setThemeColor,
  selectedChatbot,
  fetchChatbots,
  session,
  aiAgentLogo,
  setAiAgentLogo,
  onSettingsChange,
}) => {
  const { toast } = useToast();
  const [botIconEnabled, setBotIconEnabled] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [position, setPosition] = useState("bottom-right");
  const [btnLoad, setBtnLoad] = useState(false);
  const [previewTitle, setPreviewTitle] = useState("");
  const [previewDescription, setPreviewDescription] = useState("");

  // Initialize form fields when selectedChatbot changes
  useEffect(() => {
    if (selectedChatbot) {
      setCompanyName(selectedChatbot.companyName || "");
      setPreviewTitle(selectedChatbot.previewTitle || "");
      setPreviewDescription(selectedChatbot.previewDescription || "");
      setPosition(selectedChatbot.position || "bottom-right");
      setBotIconEnabled(selectedChatbot.maximize || false);
      setThemeColor(selectedChatbot.colorTheme || "#6F9DFF");
      setAiAgentLogo(selectedChatbot.aiAgentLogo || "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/assitant.jpg");
    }
  }, [selectedChatbot]);

  useEffect(() => {
    if (onSettingsChange) {
      onSettingsChange({
        themeColor,
        position,
        companyName,
        aiAgentLogo,
        botIconEnabled,
        previewTitle,
        previewDescription
      });
    }
  }, [themeColor, position, companyName, aiAgentLogo, botIconEnabled, previewTitle, previewDescription]);

  // Fetch Bot Settings
  const fetchBotSettings = useCallback(
    async (asst_id) => {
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
          setAiAgentLogo(settings?.aiAgentLogo ?? null);
          setThemeColor(settings?.colorTheme || "#6F9DFF");
          setCompanyName(settings?.companyName || "");
          setBotIconEnabled(settings?.maximize || false);
          setPosition(settings?.position || "bottom-right");
        }

        const response2 = await axios.get(`/bot/find_bot/${asst_id}`, {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        });
        if (response2.status === 200) {
          const settings = response2.data;
          setPreviewTitle(settings?.previewTitle || "");
          setPreviewDescription(settings?.previewDescription || "");
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to fetch bot settings",
          variant: "destructive",
        });
        console.error("Error fetching bot settings:", error);
      }
    },
    [session.selectedAccount?.account_id, session.user?.access_token]
  );

  useEffect(() => {
    if (selectedChatbot?.asst_id) {
      fetchBotSettings(selectedChatbot.asst_id);
    }
  }, [selectedChatbot?.asst_id, fetchBotSettings]);

  const handleFileChange = (event, type) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith("image/")) {
      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        toast({
          title: "Error",
          description: "File size should not exceed 5MB",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        if (type === "agent") {
          setAiAgentLogo(e.target.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      toast({
        title: "Error",
        description: "Please upload a valid image file",
        variant: "destructive",
      });
    }
  };

  const removeImage = (type) => {
    if (type === "agent") {
      setAiAgentLogo(null);
    }
  };

  const handleSave = async () => {
    setBtnLoad(true);
    const payload = {
      asst_id: selectedChatbot.asst_id,
      companyLogo: "",
      companyName,
      colorTheme: themeColor,
      width: "",
      maximize: botIconEnabled,
      position,
      aiAgentLogo,
    };

    try {
      console.log("Saving Payload:", {
        asst_id: selectedChatbot.asst_id,
        aiAgentLogo,
        companyName,
        colorTheme: themeColor,
        maximize: botIconEnabled,
        position,
      });

      let response;
      response = await axios.patch(
        `/settings/${session.selectedAccount.account_id}/bot/${selectedChatbot?.asst_id}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
            "Content-Type": "application/json",
          },
        }
      );

      response = await axios.patch(
        `/bot/${selectedChatbot.asst_id}/preview`,
        {
          previewTitle,
          previewDescription,
        },
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Bot settings saved successfully",
          variant: "default",
        });
      }

      // fetchBotSettings(selectedChatbot.asst_id)
      // fetchChatbots();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save bot settings",
        variant: "destructive",
      });
      console.error("Error saving bot settings:", error);
    }
    setBtnLoad(false);
  };

  const handleDefaultImageSelect = (imagePath) => {
    setAiAgentLogo(imagePath);
  };

  const ImageUploadCard = ({
    type,
    image,
    handleChange,
    handleRemove,
    title,
  }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
      <>
        <Label className="block mb-2">{title}</Label>
        <div className="space-y-4">
          <div className="relative">
            <div
              className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:border-blue-500 transition-colors"
              onClick={() => setIsOpen(!isOpen)}
            >
              <div className="flex items-center gap-3">
                {image ? (
                  <>
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-blue-500">
                      <img
                        src={image}
                        alt="Selected agent"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="font-medium">
                      {DEFAULT_AGENT_IMAGES.find(agent => agent.path === image)?.name || "Custom Image"}
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                      <Image className="w-6 h-6 text-gray-400" />
                    </div>
                    <span className="text-gray-500">Select an AI agent</span>
                  </>
                )}
              </div>
              <div className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            {isOpen && (
              <div className="absolute z-10 w-full mt-2 bg-white rounded-lg shadow-lg border">
                <div className="p-2 max-h-60 overflow-y-auto">
                  <div className="grid grid-cols-2 gap-2">
                    {DEFAULT_AGENT_IMAGES.map((agent) => (
                      <div
                        key={agent.name}
                        className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors ${
                          image === agent.path ? 'bg-blue-50' : ''
                        }`}
                        onClick={() => {
                          handleDefaultImageSelect(agent.path);
                          setIsOpen(false);
                        }}
                      >
                        <div className="relative w-10 h-10 rounded-full overflow-hidden">
                          <img
                            src={agent.path}
                            alt={agent.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="text-sm font-medium">{agent.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <Card className="border-dashed border-2 border-gray-300 flex items-center justify-center p-6 mb-4 cursor-pointer relative">
            <CardContent className="flex flex-col items-center text-center">
              {image && !DEFAULT_AGENT_IMAGES.some(agent => agent.path === image) ? (
                <div className="relative">
                  <img
                    src={image}
                    alt={`${title}`}
                    className="w-24 h-24 object-cover rounded-md"
                  />
                  <button
                    onClick={() => handleRemove(type)}
                    className="absolute top-0 right-0 bg-white rounded-full p-1 shadow-md"
                  >
                    <XCircle className="w-5 h-5 text-red-500" />
                  </button>
                </div>
              ) : (
                <>
                  <UploadCloud className="w-6 h-6 text-gray-400" />
                  <p className="text-sm text-gray-500">
                    Or upload your own image{" "}
                    <label className="text-blue-500 cursor-pointer">
                      Choose file
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleChange(e, type)}
                      />
                    </label>
                  </p>
                  <p className="text-xs text-gray-400">
                    Supported formats: jpg, png | Max: 5MB
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </>
    );
  };

  return (
    <div className="max-w mx-auto p-11 bg-white rounded-lg shadow-md ">
      <Label className="block mb-2">Bot Name</Label>
      <Input
        placeholder="Enter company name"
        className="mb-4"
        onChange={(e) => setCompanyName(e.target.value)}
        defaultValue={companyName}
      />

      <Label className="block mb-2">Chatbot Preview Title</Label>
      <Input
        placeholder="Enter chatbot preview title"
        className="mb-4"
        onChange={(e) => setPreviewTitle(e.target.value)}
        defaultValue={previewTitle}
        value={previewTitle}
      />

      <Label className="block mb-2">Chatbot Preview Description</Label>
      <Input
        placeholder="Enter chatbot preview description"
        className="mb-4"
        onChange={(e) => setPreviewDescription(e.target.value)}
        defaultValue={previewDescription}
        value={previewDescription}
      />

      <ImageUploadCard
        type="agent"
        image={aiAgentLogo}
        handleChange={handleFileChange}
        handleRemove={removeImage}
        title="AI Agent Logo"
      />

      <Label className="block mb-2 mt-2">Theme color</Label>
      <div className="flex items-center gap-2 mb-4">
        <Input
          type="color"
          value={themeColor}
          onChange={(e) => setThemeColor(e.target.value)}
          className="w-12 h-10 p-1 border rounded"
        />
        <Input
          value={themeColor}
          type="text"
          onChange={(e) => setThemeColor(e.target.value)}
          className="w-full"
        />
      </div>

      <div className="flex flex-col items-start justify-between mb-4 gap-2">
        <div className="w-full">
          <div className="flex items-center justify-between">
            <Label>Enable Auto Open</Label>
            <Switch
              className="h-14 w-24"
              themeColor={themeColor}
              checked={botIconEnabled}
              onCheckedChange={(val) => setBotIconEnabled(val)}
            />
          </div>
        </div>
      </div>

      <Label className="block mb-2 ">Position</Label>
      <Select onValueChange={(val) => setPosition(val)} defaultValue={position}>
        <SelectTrigger>
          <SelectValue placeholder="Bottom Right" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="bottom-right">Bottom Right</SelectItem>
          <SelectItem value="bottom-left">Bottom Left</SelectItem>
          <SelectItem value="top-right">Top Right</SelectItem>
          <SelectItem value="top-left">Top Left</SelectItem>
        </SelectContent>
      </Select>

      <div className="flex justify-between mt-6">
        <Button variant="outline">Cancel</Button>
        <Button onClick={handleSave} disabled={btnLoad}>
          Save changes
        </Button>
      </div>
    </div>
  );
};

export default CustomizeForm;

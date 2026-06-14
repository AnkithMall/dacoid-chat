import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useRef, useState, useEffect } from "react";
import { Plus, Trash2, InfoIcon, Copy, RefreshCw, Clock, Globe, Code, FileJson, Activity, Zap, CheckCircle2 } from "lucide-react";
import axios from "@/api/axios";
import FileUpload from "@/components/custom_ui/FileUpload";

import { Switch } from "@/components/ui/switch";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/components/AuthProvider";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import GenerateContent from "./components/GenerateContent";
import { set } from "lodash";

const functionTypesConfig = {
  custom: {
    label: "Custom",
    fields: [
      {
        name: "predefined_msg",
        label: "Delay Message",
        placeholder: "Enter delay message",
        required: false,
      },
      {
        name: "url",
        label: "Server URL",
        placeholder: "Enter Server URL",
        required: true,
      },
    ],
  },
};

const prebuiltFunctionTemplates = {
  calcom: {
    label: "Cal.com",
    function_type: "custom",
    name: "book_meeting",
    description: "This function MUST be used for booking any kind of meeting, appointment, or call. If the user requests to book, schedule, arrange, or set up a meeting, appointment, or call, always use this function and do NOT use or suggest any other function for meeting-related actions. This is the exclusive tool for all meeting bookings.",
    fields: {
      url: "https://api.cal.com/v1/bookings", // Update with your Cal.com endpoint if needed
      predefined_msg: "Booking your meeting via cal.com...",
    },
    variables: [
      { variableName: "email", variableDescription: "User's email address" },
      { variableName: "name", variableDescription: "User's full name" },
      { variableName: "notes", variableDescription: "Notes for the meeting (optional)" },
      // { variableName: "guests", variableDescription: "Array of guest emails (optional)" },
      // { variableName: "phone", variableDescription: "User's phone number (optional)" },
      { variableName: "start", variableDescription: "Start time (ISO 8601 format) Ensure format is always 'YYYY-MM-DDTHH:mm:ss" },
      // { variableName: "timeZone", variableDescription: "Time zone (e.g., America/Mazatlan)" },
      // { variableName: "language", variableDescription: "Language code (e.g., en, optional)" },
      // { variableName: "metadata", variableDescription: "Extra metadata (object, optional)" },
      // { variableName: "hasHashedBookingLink", variableDescription: "Boolean for hashed booking link (optional)" },
      // { variableName: "hashedLink", variableDescription: "Hashed link (optional, usually null)" },
    ],
  },
};

const conventionMessages = {
  botName: "Bot name must be alphanumeric and can include underscores.",
  botDescription: "Optional: Provide a meaningful description of the bot.",
  function:
    "Function calling lets you describe custom variables for your chatbot so send data to third party Apps. You can use tools like make.com or zapier to implement it.",
  functionName:
    "Function names should only contain alphabets, numbers, and underscores. Use descriptive, consistent names like fetch_user_data, process_payment, and generate_report for clarity and readability.",
  functionDescription: "Optional: Describe the purpose of the function.",
  variableName:
    "Variable names should only contain alphabets, numbers, and underscores. Use descriptive, consistent names like fetch_user_data, process_payment, and generate_report for clarity and readability.",
  variableDescription: "Optional: Provide a brief description of the variable.",
};

const initialChatbotData = {
  name: "",
  description: "",
  model: "",
  functions: [],
  parameters: [],
  isFormEnabled: false,
  isFirstMessageCustom: false,
  firstMessage: "",
  provider:"",
  suggestions: [{ suggestion: "" }],
  defaultValues: { name: "Visitor" },
  calcomApiKey: "",
};

const ChatbotForm = ({
  fetchChatbots,
  DialogClose,
  setIsDialogOpen,
  DrawerClose,
  chatbot = null,
  setIsFormEnabled,
  isEditMode = true,
  handleSelectChatbot,
}) => {
  const session = useAuth();
  console.log("Initial state",initialChatbotData);
  
  const [chatBotData, setChatBotData] = useState(initialChatbotData);
  const [alert, setAlert] = useState(null);
  const [errors, setErrors] = useState({});
  const [webhook, setWebhook] = useState(null);
  const [showWebhookUrl, setShowWebhookUrl] = useState(false);
  const [pendingIntegration, setPendingIntegration] = useState(null);
  const [integrationApiKey, setIntegrationApiKey] = useState('');
  const [integrationEventTypeId, setIntegrationEventTypeId] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const providerList = [
    { id: "DacoidChat"},
    { id: "openai" },
    { id: "gemini" }
  ];
  const [modelList, setModelList] = useState([
    { id: "gpt-4o" },
    { id: "gpt-4o-mini" },
    { id: "gpt-3.5-turbo" },
    { id: "o3-mini" },
    { id: "o1" },
    { id: "gpt-35-turbo" },
    { id: "azure/gpt-35-turbo" },
    { id: "azure/gpt-4o" },
    { id: "azure/gpt-4o-mini" },
    { id: "azure/o3-mini" },
  ]);

  const allModels = {
    openai: [
      { id: "gpt-4o" },
      { id: "gpt-4o-mini" },
      { id: "gpt-3.5-turbo" },
      { id: "o3-mini" },
      { id: "o1" },
    ],
    gemini: [
    ],
    DacoidChat:[
      { id: "azure/gpt-35-turbo" },
      { id: "azure/gpt-4o" },
      { id: "azure/gpt-4o-mini" },
      { id: "azure/o3-mini" },
    ]
  };
  


  const [createLoad, setCreateLoad] = useState(false);
  const [isChanged, setIsChanged] = useState(false);
  const { toast } = useToast();

  // First message related
  const [showDropdown, setShowDropdown] = useState(false);
  const [cursorPosition, setCursorPosition] = useState(null);
  const inputRef = useRef(null);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setChatBotData((prev) => ({
      ...prev,
      firstMessage: value,
    }));
    setIsChanged(true);

    // Detect `/` at the current cursor position
    const lastPart = value.slice(0, e.target.selectionStart);
    if (lastPart.endsWith("/")) {
      setShowDropdown(true);
      setCursorPosition(e.target.selectionStart);
    } else {
      setShowDropdown(false);
    }
  };

  const insertParameter = (param) => {
    if (cursorPosition === null) return;

    // Replace `/` with `{{ param }}`
    const before = chatBotData.firstMessage.slice(0, cursorPosition - 1); // Remove `/`
    const after = chatBotData.firstMessage.slice(cursorPosition);
    const updatedMessage = `${before}{{ ${param} }}${after}`;

    setChatBotData((prev) => ({
      ...prev,
      firstMessage: updatedMessage,
    }));
    setShowDropdown(false);

    // Set cursor after the inserted parameter
    setTimeout(() => {
      inputRef.current.selectionStart = inputRef.current.selectionEnd =
        before.length + param.length + 6; // `{{ param }}`
      inputRef.current.focus();
    }, 0);
  };

  const handleAddParameter = () => {
    setChatBotData((prev) => ({
      ...prev,
      parameters: [
        ...prev.parameters,
        { name: "", description: "", field_name: "" },
      ],
    }));
    setIsChanged(true);
  };

  const handleFieldValueChange = (index, value) => {
    setChatBotData((prev) => {
      const newParams = [...prev.parameters];
      newParams[index].field_name = value;
      return { ...prev, parameters: newParams };
    });
    setIsChanged(true);
  };

  const handleParameterChange = (index, field, value) => {
    setChatBotData((prev) => {
      const newParams = [...prev.parameters];
      newParams[index][field] = value;
      return { ...prev, parameters: newParams };
    });
    setIsChanged(true);
  };

  const handleRemoveParameter = (index) => {
    setChatBotData((prev) => ({
      ...prev,
      parameters: prev.parameters.filter((_, i) => i !== index),
    }));
    setIsChanged(true);
  };
  console.log("Chat Bot Data",chatBotData);
  
  const formatChatbotData = () => ({
    account: session.selectedAccount.account_id,
    asst_id: chatbot?.asst_id || null,
    name: chatBotData.name,
    description: chatBotData.description,
    botModel: chatBotData.model,
    functions: chatBotData.functions,
    default_values: chatBotData.defaultValues,
    params: chatBotData.parameters,
    provider: chatBotData.provider,
    isFormEnabled: chatBotData.isFormEnabled,
    firstMessage: chatBotData.isFirstMessageCustom
      ? chatBotData.firstMessage
      : "",
    suggestions: chatBotData.suggestions.map((suggestion) => ({
      suggestion: suggestion.suggestion,
    })),
    calcomApiKey: chatBotData.calcomApiKey,
  });

  const validateOpenAIName = (name) => /^[a-zA-Z0-9_-]+$/.test(name);
  const validateOpenAIDescription = (description) => description?.length > 0;

  const validateFields = () => {
    const newErrors = {};

    // Validate Bot Info
    if (!chatBotData.name) {
      newErrors.botName =
        "Name is required and must follow OpenAI naming conventions.";

        toast({
          title: "Validation Error",
          description: "Name is required and must follow OpenAI naming conventions.",
          variant: "destructive",
        });
      
    }
    if (
      chatBotData.description &&
      !validateOpenAIDescription(chatBotData.description)
    ) {
      newErrors.botDescription = "Description must be valid if provided.";
      toast({
        title: "Validation Error",
        description: "Description must be valid if provided.",
        variant: "destructive",
      });
    }
    if (!chatBotData.model) {
      newErrors.model = "Model is required.";
      toast({
        title: "Validation Error",
        description: "Model is required.",
        variant: "destructive",
      });
    }

    // Validate Functions
    chatBotData.functions.forEach((func, index) => {
      const funcErrors = {};
      
      if (!func.name || !validateOpenAIName(func.name)) {
        funcErrors.name =
          "Function name is required and must follow OpenAI naming conventions.";
          toast({
            title: "Validation Error",
            description: "Function name is required and must follow OpenAI naming conventions.",
            variant: "destructive",
          });
      }
      if (func.description && !validateOpenAIDescription(func.description)) {
        funcErrors.description =
          "Function description must be valid if provided.";
          toast({
            title: "Validation Error",
            description: "Function description must be valid if provided.",
            variant: "destructive",
          });
      }
      const typeConfig = functionTypesConfig[func.function_type];
      if (typeConfig) {
        typeConfig.fields.forEach((field) => {
          if (field.required && !func.fields[field.name]) {
            funcErrors[field.name] = `${field.label} is required.`;
            toast({
              title: "Validation Error",
              description:  `${field.label} is required.`,
              variant: "destructive",
            });
          }
        });
      }
      func.variables.forEach((variable, varIndex) => {
        console.log("Function Var",variable,validateOpenAIName(variable.variableName));
        if (!variable.variableName || !validateOpenAIName(variable.variableName)) {
          funcErrors[`variable_${varIndex}_key`] =
            "Variable key must follow OpenAI naming conventions.";
            toast({
              title: "Validation Error",
              description:  "Variable key must follow OpenAI naming conventions.",
              variant: "destructive",
            });
        }
        if (variable.variableDescription && !validateOpenAIDescription(variable.variableDescription)) {
          funcErrors[`variable_${varIndex}_value`] =
            "Variable description must be valid if provided.";
            toast({
              title: "Validation Error",
              description:  "Variable description must be valid if provided.",
              variant: "destructive",
            });
        }
      });

      if (Object.keys(funcErrors).length > 0) {
        newErrors[`functions_${index}`] = funcErrors;
        // toast({
        //   title: "Validation Error",
        //   description:  funcErrors,
        //   variant: "destructive",
        // });
      }
    });

    setErrors(newErrors);

    console.log("Errors ", newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFunctionTypeChange = (index, type) => {
    setChatBotData((prev) => {
      const updatedFunctions = prev.functions.map((func, i) => {
        if (i === index) {
          const typeFields = functionTypesConfig[type]?.fields || [];
          const newFields = typeFields.reduce((acc, field) => {
            acc[field.name] = ""; // Initialize fields specific to the type
            return acc;
          }, {});

          return {
            ...func,
            function_type: type,
            fields: newFields, // Add type-specific fields
          };
        }
        return func;
      });
      return { ...prev, functions: updatedFunctions };
    });
  };

  const handleChange = (index, field, value) => {
    setChatBotData((prev) => {
      const updatedFunctions = prev.functions.map((func, i) => {
        if (i === index) {
          if (Object.keys(func.fields).includes(field)) {
            // Update fields if it's a type-specific field
            return {
              ...func,
              fields: {
                ...func.fields,
                [field]: value,
              },
            };
          } else {
            // Update other function properties
            return {
              ...func,
              [field]: value,
            };
          }
        }
        return func;
      });
      return { ...prev, functions: updatedFunctions };
    });
    setIsChanged(true);
  };

  const handleAddVariable = (index) => {
    setChatBotData((prev) => {
      const updatedFunctions = prev.functions.map((func, i) => {
        if (i === index) {
          return {
            ...func,
            variables: [
              ...func.variables,
              { variableName: "", variableDescription: "" },
            ],
          };
        }
        return func;
      });
      return { ...prev, functions: updatedFunctions };
    });
    setIsChanged(true);
  };

  const handleFirstMessageToggle = () => {
    setChatBotData((prev) => ({
      ...prev,
      isFirstMessageCustom: !prev.isFirstMessageCustom,
      firstMessage: prev.isFirstMessageCustom ? "" : prev.firstMessage,
    }));
    setIsChanged(true);
  };

  const handleVariableChange = (index, varIndex, field, value) => {
    setChatBotData((prev) => {
      const updatedFunctions = prev.functions.map((func, i) => {
        if (i === index) {
          const updatedVariables = func.variables.map((variable, vi) =>
            vi === varIndex ? { ...variable, [field]: value } : variable
          );
          return { ...func, variables: updatedVariables };
        }
        return func;
      });
      return { ...prev, functions: updatedFunctions };
    });
    setIsChanged(true);
  };

  const handleRemoveVariable = (index, varIndex) => {
    setChatBotData((prev) => {
      const updatedFunctions = prev.functions.map((func, i) => {
        if (i === index) {
          const updatedVariables = func.variables.filter(
            (_, vi) => vi !== varIndex
          );
          return { ...func, variables: updatedVariables };
        }
        return func;
      });
      return { ...prev, functions: updatedFunctions };
    });
    setIsChanged(true);
  };

  const handleAddFunction = () => {
    const function_type = "custom"; // Default type
    const typeFields = functionTypesConfig[function_type]?.fields || [];
    const fields = typeFields.reduce((acc, field) => {
      acc[field.name] = ""; // Initialize fields specific to the type
      return acc;
    }, {});

    setChatBotData((prev) => ({
      ...prev,
      functions: [
        ...prev.functions,
        { function_type, name: "", description: "", fields, variables: [] },
      ],
    }));
    setIsChanged(true);
  };

  const handleRemoveFunction = (index) => {
    setChatBotData((prev) => ({
      ...prev,
      functions: prev.functions.filter((_, i) => i !== index),
    }));
    setIsChanged(true);
  };

  const handleSubmit = async (e) => {
    console.log("Submitting form with data:", chatBotData);
    e.preventDefault();
    
    if (!validateFields()) {
      console.log("Form validation failed");
      return;
    }
    
    console.log("Form validated successfully");
    setCreateLoad(true);
    
    try {
      const payload = formatChatbotData();
      
      // Generate AI message if first message is not custom
      // if (!chatBotData.isFirstMessageCustom) {
      //   payload.firstMessage = await generateAIMessage(
      //     chatBotData.description,
      //     chatBotData.provider,
      //     chatBotData.model
      //   );
      // }
      
      console.log("Formatted payload:", payload);

      let response;

      if (isEditMode) {
        console.log("Updating existing chatbot:", chatbot.asst_id);
        response = await axios.patch(`/ai-services/${payload.provider}/assistants/${chatbot.asst_id}`, payload, {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        });
      } else {
        response = await axios.post(`/ai-services/${payload.provider}/assistants`, payload, {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        });
      }

      if (response.status === 200 || response.status === 201) {
        console.log("Chatbot operation successful");
        setAlert({
          type: "success",
          message: isEditMode
            ? "Chatbot updated successfully!"
            : "Chatbot created successfully!",
        });

        fetchChatbots();
        toast({
          title: "Success",
          description: isEditMode
            ? "Chatbot updated successfully"
            : "Chatbot created successfully",
        });

        if (isEditMode) {
          handleSelectChatbot(chatbot);
          setIsChanged(false); // Reset isChanged after successful update

          // Create version for existing chatbot
          console.log("Creating version for chatbot");
          const versionResponse = await axios.post(
            `/bot/${chatbot.asst_id}/version`,
            { snapshot: payload },
            {
              headers: {
                Authorization: `Bearer ${session.user.access_token}`,
              },
            }
          );
          console.log("Version created:", versionResponse);
        } else {
          resetForm();
          if (response.data && response.data.chatbot) {
            handleSelectChatbot(response.data.chatbot);
          }
        }

        if (setIsDialogOpen) {
          setIsDialogOpen(false);
        }
      } else {
        console.error("Unexpected response status:", response.status);
        toast({
          title: "Error",
          description: "Something went wrong",
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
      setAlert({ type: "error", message: error.message });
    } finally {
      setCreateLoad(false);
    }
  };

  useEffect(() => {
    if (chatbot && isEditMode) {
      console.log("Loading chatbot data in edit mode:", chatbot);
      setChatBotData({
        name: chatbot.name || "",
        description: chatbot.description || "",
        model: chatbot.botModel || "",
        provider: chatbot.provider || "",
        functions:
          chatbot.functions?.map((func) => ({
            name: func.name,
            function_type: func.function_type,
            description: func.description,
            fields: func.fields || {},
            variables: func.variables || [],
          })) || [],
        parameters: chatbot.params || [],
        isFormEnabled: chatbot.isFormEnabled || false,
        isFirstMessageCustom: !!chatbot.firstMessage,
        firstMessage: chatbot.firstMessage || "",
        suggestions: chatbot.suggestions || [{ suggestion: "" }],
        defaultValues: chatbot.default_values || { name: "Visitor" },
        calcomApiKey: chatbot.calcomApiKey || "",
      });
      
      // Check if Cal.com integration exists
      const hasCalCom = chatbot.functions?.some(func => func.name === 'book_cal_com_meeting');
      
      setIsChanged(false); // Reset isChanged when loading data
    } else {
      // Initialize with defaults for new chatbot
      resetForm();
    }
  }, [chatbot, isEditMode]);

  const resetForm = () => {
    setChatBotData(initialChatbotData);
    setAlert(null);
    setErrors({});
  };

  const handleGenericChange = (field, value) => {
    setIsChanged(true);
    setChatBotData((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "provider" && { model: "" }) // Reset model when provider changes
    }));
  
    if (field === "provider") {
      setModelList(allModels[value] || []); // Update modelList based on provider
    }
  };
  



  const handleNestedChange = (parentField, field, value) => {
    setIsChanged(true);
    setChatBotData((prev) => ({
      ...prev,
      [parentField]: {
        ...prev[parentField],
        [field]: value,
      },
    }));
  };

  const handleShowWebhookUrl = async () => {
    if (!webhook) {
      await fetchWebhook(); // This will create a webhook if it doesn't exist
    }
    setShowWebhookUrl(!showWebhookUrl);
  };

  // Add function to fetch webhook
  const fetchWebhook = async () => {
    if (!session.selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No account selected",
      });
      return;
    }

    try {
      const response = await axios.get('/webhook/list', {
        params: {
          account: session.selectedAccount.account_id
        }
      });
      
      if (response.data.length === 0) {
        await createWebhook();
      } else {
        setWebhook(response.data[0]);
      }
    } catch (error) {
      console.log("error object in webhook", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.response?.data?.message || "Failed to fetch webhook",
      });
    }
  };

  const createWebhook = async () => {
    if (!session.selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No account selected",
      });
      return;
    }

    try {
      const response = await axios.post('/webhook/create', {}, {
        params: {
          account: session.selectedAccount.account_id
        }
      });
      setWebhook(response.data);
      toast({
        title: "Success",
        description: "Webhook created successfully",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.response?.data?.message || "Failed to create webhook",
      });
    }
  };

  const copyWebhookUrl = (url) => {
    const backendUrl = import.meta.env.VITE_BASE_URL_BACKEND_SERVER || 'http://localhost:3000';
    const fullUrl = `${backendUrl}${url}`;
    navigator.clipboard.writeText(fullUrl);
    toast({
      title: "Success",
      description: "Webhook URL copied to clipboard",
    });
  };

  const handleAddIntegration = (value) => {
    if (!value) return;

    if (value === 'calcom') {
      setPendingIntegration('calcom');
      return;
    }

    if (prebuiltFunctionTemplates[value]) {
        const template = prebuiltFunctionTemplates[value];
        setChatBotData((prev) => {
            const alreadyExists = prev.functions.some(
                (fn) => fn.name === template.name
            );
            if (alreadyExists) return prev;
            return {
                ...prev,
                functions: [...prev.functions, { ...template }],
            };
        });
        setIsChanged(true);
    }
  };

  const handleConnectIntegration = async () => {
    if (!pendingIntegration || !integrationApiKey || !integrationEventTypeId) return;
    setIsConnecting(true);
    try {
      if (pendingIntegration === 'calcom') {
        if (!chatbot?.asst_id) {
          toast({
            title: 'Error',
            description: 'Cannot save integration key without an assistant ID. Please save the chatbot first.',
            variant: 'destructive',
          });
          setIsConnecting(false);
          return;
        }
        await axios.post('/tool-call-integration/key', {
          account: session.selectedAccount.account_id,
          provider: 'calcom',
          asst_id: chatbot.asst_id,
          key: integrationApiKey,
          eventTypeId: integrationEventTypeId,
          name: 'Cal.com Key',
          description: 'User provided Cal.com API key and event type ID',
        });
        setChatBotData((prev) => {
          const alreadyExists = prev.functions.some(
            (fn) => fn.name === prebuiltFunctionTemplates['calcom'].name
          );
          if (alreadyExists) return prev;
          return {
            ...prev,
            functions: [
              ...prev.functions,
              { ...prebuiltFunctionTemplates['calcom'] },
            ],
          };
        });
        setIsChanged(true);
        toast({ title: 'Success', description: 'Cal.com connected successfully!' });
        setPendingIntegration(null);
        setIntegrationApiKey('');
        setIntegrationEventTypeId('');
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: err?.response?.data?.message || `Failed to connect ${pendingIntegration}`,
        variant: 'destructive',
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleCancelIntegration = () => {
    setPendingIntegration(null);
    setIntegrationApiKey('');
    setIntegrationEventTypeId('');
  };

  const handleDisconnectIntegration = (integrationKey) => {
    const functionNameToRemove = prebuiltFunctionTemplates[integrationKey].name;
    setChatBotData((prev) => ({
      ...prev,
      functions: prev.functions.filter(
        (func) => func.name !== functionNameToRemove
      ),
    }));
    setIsChanged(true);
    toast({
      title: `${prebuiltFunctionTemplates[integrationKey].label} disconnected`,
      description: "The integration has been disconnected.",
    });
  };

  return (
    <div
      className="create_chatbot_form h-full p-11 flex flex-col gap-[1.15rem] overflow-y-auto relative -top-7 "
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()} 
    >
      <div className="button-group flex justify-end gap-3 h-full">
        {isEditMode && (
          <Button
            type="submit"
            className=""
            onClick={handleSubmit}
            disabled={!isChanged || createLoad}
          >
            {createLoad ? (
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
            ) : (
              <></>
            )}
            {isEditMode ? "Save changes" : "Create Chatbot"}
          </Button>
        )}
      </div>
      {/* Chatbot name */}
      <div className="chatbot-name grid w-full items-center gap-1.5 ">
        <Label htmlFor="name" className="text-[#667085] text-[16px]">
          Chatbot name
        </Label>
        <Input
          type="text"
          id="name"
          placeholder="Enter chatbot name"
          className="bg-[#F6F8F9]"
          value={chatBotData.name}
          onChange={(e) => handleGenericChange("name", e.target.value)}
        />
      </div>
      {/* Provider */}
      {/* <div className="chatbot-models grid w-full items-center gap-1.5 ">
        <Label htmlFor="providers" className="text-[#667085] text-[16px]">
          Provider
        </Label>
        <Select
          id="providers"
          onValueChange={(value) => handleGenericChange("provider", value)}
          value={chatBotData.provider}
          >
        <SelectTrigger className="w-full bg-[#F6F8F9]">
        <SelectValue placeholder="Select a Provider" />
        </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {providerList.map((provider, i) => (
                <SelectItem key={i} value={provider.id}>
                  {provider.id}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div> */}
      {/* Models */}
      {/* <div className="chatbot-models grid w-full items-center gap-1.5 ">
        <Label htmlFor="models" className="text-[#667085] text-[16px]">
          Model
        </Label>
        <Select
          id="models"
          onValueChange={(value) => handleGenericChange("model", value)}
          value={chatBotData.model}
        >
          <SelectTrigger className="w-full bg-[#F6F8F9">
            <SelectValue
              placeholder="Select a Model"
              className="bg-[#F6F8F9]"
            />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {modelList.map((model, i) => (
                <SelectItem key={i} value={model.id}>
                  {model.id}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div> */}

      {/* Provider */}
      <div className="chatbot-models grid w-full items-center gap-1.5 ">
  <Label htmlFor="providers" className="text-[#667085] text-[16px]">
    Provider
  </Label>
  <Select
    id="providers"
    onValueChange={(value) => handleGenericChange("provider", value)}
    value={chatBotData.provider}
  >
    <SelectTrigger className="w-full bg-[#F6F8F9]">
      <SelectValue placeholder="Select a Provider" />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        {providerList.map((provider, i) => (
          <SelectItem key={i} value={provider.id}>
            {provider.id}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
      </div>

      {/* Models */}
      <div className="chatbot-models grid w-full items-center gap-1.5 ">
  <Label htmlFor="models" className="text-[#667085] text-[16px]">
    Model
  </Label>
  <Select
    id="models"
    disabled={!chatBotData.provider} // Disable if no provider selected
    onValueChange={(value) => handleGenericChange("model", value)}
    value={chatBotData.model}
  >
    <SelectTrigger className="w-full bg-[#F6F8F9]">
      <SelectValue placeholder="Select a Model" />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        {allModels[String(chatBotData.provider)]?.map((model, i) => (
        <SelectItem key={i} value={model.id}>
        {model.id}
        </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
      </div>



      {/* First message */}
      <div className="first-message-toggle grid w-full  items-center gap-1.5">
        <Label
          htmlFor="firstMessageToggle"
          className="text-[#667085] text-[16px] flex items-center gap-2"
        >
          First Message
          <div
            className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300 ${
              chatBotData.isFirstMessageCustom ? "bg-blue-500" : "bg-gray-300"
            }`}
            onClick={handleFirstMessageToggle}
          >
            <div
              className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                chatBotData.isFirstMessageCustom
                  ? "translate-x-5"
                  : "translate-x-0"
              }`}
            />
          </div>
        </Label>
        {chatBotData.isFirstMessageCustom ? (
          <div className="relative w-full ">
            <textarea
              ref={inputRef}
              value={chatBotData.firstMessage}
              onChange={handleInputChange}
              placeholder="Enter first message"
              className="bg-[#F6F8F9] w-full p-2 border rounded"
              rows={2}
            />
            {showDropdown && (
              <ul className="absolute left-0 mt-1 bg-white border rounded shadow-md w-full">
                {chatBotData.parameters.map((param, index) => (
                  <li
                    key={index}
                    className="p-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => insertParameter(param.name)}
                  >
                    {param.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <p className="text-[#667085]">An AI-generated first message will be used if none is entered.</p>
        )}
      </div>
      {/* Chatbot instructions */}
      <div className="chatbot-instructions grid w-full  items-center gap-1.5">
        <Label
          htmlFor="instructions"
          className="text-[#667085] flex flex-row items-center justify-between"
        >
          <div>
            <span className="flex items-center gap-2 text-[#667085]">
              Instructions
              <TooltipProvider disableHoverableContent>
                <Tooltip>
                  <TooltipTrigger>
                    <InfoIcon className="w-4 h-4" />
                  </TooltipTrigger>
                  <TooltipContent className="w-[200px]">
                    <b>Role:</b> Describe the Agent's purpose.
                    <b>Task:</b> Outline responsibilities and tools.
                    <b>Description:</b> Steps to complete tasks, e.g., use docs
                    and log in Airtable.
                    <b>Examples:</b>
                    Q: What services do you offer? A: We develop AI Agents via
                    Agentive. Share details or provide your email for a
                    consultation. Q: Where are you based? A: New Zealand, with
                    remote teams globally.
                    <b>Notes:</b> Stay professional and concise.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <GenerateContent
              setBotDescription={(desc) =>
                handleGenericChange("description", desc)
              }
            />
          </div>
        </Label>
        <Textarea
          id="instructions"
          placeholder="Role: AI Chatbot Creator

Task: Help businesses build AI-powered chatbots for customer support and sales, including automation, human agent integration, and third-party app connections.

Example Conversation:
User: I want a chatbot for my e-commerce site. Can it handle customer queries and escalate issues?
AI Chatbot: Absolutely! We can set up AI responses for FAQs like order tracking and returns. For complex issues, we'll integrate human agents who can take over when needed.
User: Can it sync with my CRM?
AI Chatbot: Yes! We'll connect it to your CRM to track customer interactions, ensuring personalized support.

Notes:
	•	Maintain a professional, concise, and engaging tone."
          rows="10"
          className="bg-[#F6F8F9]"
          value={chatBotData.description}
          onChange={(e) => handleGenericChange("description", e.target.value)}
        />
      </div>
      {/* Integrations Section */}
      {isEditMode ? (
        <div className="integrations grid w-full items-center gap-2.5 border border-[#E6EBF0] rounded-lg p-3">
          <Label htmlFor="integration" className="text-[#667085] text-[16px]">
            Integrations
          </Label>

          <div className="flex flex-col gap-2">
            {chatBotData.functions
              .filter((func) =>
                Object.values(prebuiltFunctionTemplates).some(
                  (tmpl) => tmpl.name === func.name
                )
              )
              .map((func) => {
                const templateKey = Object.keys(
                  prebuiltFunctionTemplates
                ).find(
                  (key) => prebuiltFunctionTemplates[key].name === func.name
                );
                if (!templateKey) return null;
                const template = prebuiltFunctionTemplates[templateKey];

                return (
                  <div
                    key={func.name}
                    className="flex items-center justify-between p-3 pl-4 pr-2 bg-slate-50 border rounded-md"
                  >
                    <div className="flex items-center gap-3">
                      <Zap size={20} className="text-gray-600" />
                      <span className="text-slate-800 text-sm font-semibold">
                        {template.label}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDisconnectIntegration(templateKey)}
                    >
                      Disconnect
                    </Button>
                  </div>
                );
              })}
          </div>

          {pendingIntegration === "calcom" ? (
            <div className="p-3 border rounded-lg bg-gray-50">
              <h3 className="text-sm font-semibold text-gray-800">
                Connect to Cal.com
              </h3>
              <p className="text-xs text-gray-500 mb-2">
                Enter your API key and Event Type ID to continue.
                <a
                  href="https://app.cal.com/settings/developer/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline ml-1"
                >
                  Find your key here.
                </a>
              </p>
              <Input
                type="password"
                placeholder="Paste your Cal.com API key"
                value={integrationApiKey}
                onChange={(e) => setIntegrationApiKey(e.target.value)}
                className="bg-white"
              />
              <Input
                type="text"
                placeholder="Enter your Cal.com Event Type ID"
                value={integrationEventTypeId || ''}
                onChange={(e) => setIntegrationEventTypeId(e.target.value)}
                className="bg-white mt-2"
              />
              <div className="flex justify-end gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancelIntegration}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleConnectIntegration}
                  disabled={isConnecting || !integrationApiKey || !integrationEventTypeId}
                >
                  {isConnecting ? "Connecting..." : "Connect"}
                </Button>
              </div>
            </div>
          ) : (
            <Select
              onValueChange={(value) => {
                handleAddIntegration(value);
              }}
              value=""
            >
              <SelectTrigger className="w-full bg-[#F6F8F9]">
                <SelectValue placeholder="Add an Integration" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Available Integrations</SelectLabel>
                  {Object.keys(prebuiltFunctionTemplates).map((key) => {
                    const template = prebuiltFunctionTemplates[key];
                    const isAdded = chatBotData.functions.some(
                      (f) => f.name === template.name
                    );
                    return (
                      <SelectItem key={key} value={key} disabled={isAdded}>
                        {template.label}
                      </SelectItem>
                    );
                  })}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        </div>
      ) : (
        <div className="integrations-disabled grid w-full items-center gap-1.5 border border-dashed border-[#E6EBF0] rounded-lg p-3 text-center">
            <Label className="text-gray-500">Integrations</Label>
            <p className="text-sm text-gray-400">Save the chatbot to enable integrations.</p>
        </div>
      )}
      {/* Functions */}
      <div className="functions grid w-full  items-center gap-1.5 border border-[#E6EBF0] rounded-lg p-3">
        <span htmlFor="instructions" className="text-[#667085] flex gap-1">
          Functions
          <TooltipProvider disableHoverableContent>
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon className="w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="w-40">{conventionMessages.function}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </span>
        
        {(() => {
          const customFunctions = chatBotData.functions.filter(
            (func) =>
              !Object.values(prebuiltFunctionTemplates).some(
                (tmpl) => tmpl.name === func.name
              )
          );

          if (customFunctions.length === 0) {
            return (
          <>
            <Button
              onClick={handleAddFunction}
              className="bg-[#F6F8F9] text-[#007AFF] hover:bg-[#007AFF] hover:text-[#F6F8F9] border border-[#E6EBF0]"
            >
              <Plus />
              Add function
            </Button>
          </>
            );
          }

          return (
          <>
              {customFunctions.map((func) => {
                const originalIndex = chatBotData.functions.findIndex(f => f === func);
                return (
              <div
                  key={originalIndex}
                className="border rounded-lg h-full p-5 flex flex-col gap-2"
              >
                <span className="text-[#667085] flex flex-row gap-2 items-center">
                  Name*
                  <TooltipProvider disableHoverableContent>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <InfoIcon className="w-4" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="w-40">
                          {conventionMessages.functionName}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </span>

                <Input
                  className="bg-[#F6F8F9]"
                  placeholder="Function Name"
                  value={func.name}
                    onChange={(e) => handleChange(originalIndex, "name", e.target.value)}
                />

                <span className="text-[#667085]">Description</span>
                <Textarea
                  className="bg-[#F6F8F9]"
                  placeholder="Function Description"
                  rows="3"
                  value={func.description}
                  onChange={(e) =>
                      handleChange(originalIndex, "description", e.target.value)
                  }
                />

                {functionTypesConfig[func.function_type]?.fields.map(
                  (field) => {
                    return (
                      <div key={field.name} className="">
                        <span className="text-[#667085]">{field.label}</span>
                        <Input
                          className="bg-[#F6F8F9]"
                          placeholder={field.placeholder}
                          value={func?.fields?.[field?.name] || ""}
                          onChange={(e) =>
                              handleChange(originalIndex, field.name, e.target.value)
                          }
                        />
                        {field.name === 'url' && (
                          <div className="mt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleShowWebhookUrl}
                              className="w-full mb-2"
                            >
                              {showWebhookUrl ? "Hide the test webhook URL." : "Reveal the test webhook URL."}
                            </Button>
                            {showWebhookUrl && webhook && (
                              <div className="border rounded-lg p-3 bg-gray-50">
                                <span className="text-[#667085] text-sm block mb-2">Webhook URL</span>
                                <div className="flex gap-2">
                                  <Input
                                    className="bg-white"
                                    value={`${import.meta.env.VITE_BASE_URL_BACKEND_SERVER}${webhook.url}`}
                                    readOnly
                                  />
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => copyWebhookUrl(webhook.url)}
                                  >
                                    <Copy className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  }
                )}

                <div className="border p-2 rounded-lg gap-1">
                  <span className="text-[#667085] flex flex-row gap-2 items-center">
                    Variables
                    <TooltipProvider disableHoverableContent>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <InfoIcon className="w-4" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="w-40">
                            <span>Used to collect data on the platform:</span>
                            <br />
                            <span> • Variable Name - DOB</span>
                            <br />
                            <span>• Description - Collect DOB of the user</span>
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </span>
                  {func.variables.map((variable, varIndex) => (
                    <div key={varIndex} className="flex flex-col gap-2">
                      <span className="text-[#667085] flex flex-row gap-2 items-center">
                        Name*
                        <TooltipProvider disableHoverableContent>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <InfoIcon className="w-4" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="w-40">
                                {conventionMessages.variableName}
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <Button
                          variant="ghost"
                          size="sm"
                            onClick={() => handleRemoveVariable(originalIndex, varIndex)}
                          className="text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </span>
                      <Input
                        className="bg-[#F6F8F9]"
                        placeholder="Name"
                        value={variable.variableName}
                        onChange={(e) =>
                          handleVariableChange(
                              originalIndex,
                            varIndex,
                            "variableName",
                            e.target.value
                          )
                        }
                      />
                      <span className="text-[#667085]">Description</span>
                      <Textarea
                        rows={2}
                        placeholder="Description"
                        className="bg-[#F6F8F9]"
                        value={variable.variableDescription}
                        onChange={(e) =>
                          handleVariableChange(
                              originalIndex,
                            varIndex,
                            "variableDescription",
                            e.target.value
                          )
                        }
                      />
                    </div>
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                    onClick={() => handleAddVariable(originalIndex)}
                  className="mt-2"
                >
                  Add Variable
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                    onClick={() => handleRemoveFunction(originalIndex)}
                  className="flex items-center text-red-500 mt-4 w-full"
                >
                  <Trash2 className="w-4 h-4 mr-1" /> Remove Function
                </Button>
              </div>
              )})}
          </>
          );
        })()}

        <Button
          onClick={handleAddFunction}
          className={`bg-[#F6F8F9] text-[#007AFF] hover:bg-[#007AFF] hover:text-[#F6F8F9] border border-[#E6EBF0] ${
            chatBotData.functions.filter(
              (func) =>
                !Object.values(prebuiltFunctionTemplates).some(
                  (tmpl) => tmpl.name === func.name
                )
            ).length === 0
              ? "hidden"
              : ""
          }`}
        >
          <Plus />
          Add function
        </Button>
      </div>


            

      {/* First message toggle */}
      {/* <div
        className="flex items-center gap-2 cursor-pointer"
        onClick={() =>
          handleGenericChange("isFormEnabled", !chatBotData.isFormEnabled)
        }
      >
        <span className="text-gray-700 text-sm">
          {chatBotData.isFormEnabled ? "Form Enabled" : "Form Disabled"}
        </span>
        <div
          className={`w-10 h-5 flex items-center rounded-full p-1 transition-all duration-300 ${
            chatBotData.isFormEnabled ? "bg-blue-500" : "bg-gray-300"
          }`}
        >
          <div
            className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
              chatBotData.isFormEnabled ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </div>
      </div> */}
      {/* Create Parameter */}
      {/* <div className="parameters grid w-full  items-center gap-1.5 border border-[#E6EBF0] rounded-lg p-3">
        <span htmlFor="parameters" className="text-[#667085] flex gap-1">
          Parameters
          <TooltipProvider disableHoverableContent>
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon className="w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="w-40">
                  Here you can add parameters that will be used in the chatbot
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </span>
        {chatBotData.parameters?.length === 0 ? (
          <>
            <Button
              onClick={handleAddParameter}
              className="bg-[#F6F8F9] text-[#007AFF] hover:bg-[#007AFF] hover:text-[#F6F8F9] border border-[#E6EBF0]"
            >
              <Plus />
              Add Parameter
            </Button>
          </>
        ) : (
          <>
            {chatBotData.parameters?.map((param, index) => (
              <div
                key={index}
                className="border rounded-lg h-full p-5 flex flex-col gap-2"
              >
                <span className="text-[#667085]">Field Name</span>
                <Input
                  className="bg-[#F6F8F9]"
                  placeholder="Field Name"
                  value={param.field_name}
                  onChange={(e) =>
                    handleFieldValueChange(index, e.target.value)
                  }
                />
                <span className="text-[#667085]">Parameter</span>
                <Input
                  className="bg-[#F6F8F9]"
                  placeholder="Parameter Name"
                  value={param.name}
                  onChange={(e) =>
                    handleParameterChange(index, "name", e.target.value)
                  }
                />

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveParameter(index)}
                  className="flex items-center text-red-500 mt-4 w-full"
                >
                  <Trash2 className="w-4 h-4 mr-1" /> Remove Parameter
                </Button>
              </div>
            ))}
          </>
        )}
        <Button
          onClick={handleAddParameter}
          className={`bg-[#F6F8F9] text-[#007AFF] hover:bg-[#007AFF] hover:text-[#F6F8F9] border border-[#E6EBF0] ${
            chatBotData.parameters?.length === 0 ? "hidden" : ""
          }`}
        >
          <Plus />
          Add Parameter
        </Button>
      </div> */}





      {/* Set default values (name, email) */}
      <div className="parameters grid w-full  items-center gap-1.5 border border-[#E6EBF0] rounded-lg p-3">
        <span className="text-[#667085] flex flex-row gap-2 items-center">
          Set default values
          <TooltipProvider disableHoverableContent>
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon className="w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="w-40">
                  This will be the default value for the field
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </span>
        <label
          htmlFor="name"
          className="text-[#667085] text-sm flex flex-row gap-2 items-center"
        >
          Name
          <TooltipProvider disableHoverableContent>
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon className="w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="w-40">
                  This will be displayed as the title for the conversation
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </label>
        <Input
          className="bg-[#F6F8F9]"
          placeholder="Name"
          value={chatBotData.defaultValues.name}
          onChange={(e) =>
            handleNestedChange("defaultValues", "name", e.target.value)
          }
        />
      </div>

      <div className="button-group flex justify-end gap-3 h-full">
        {!isEditMode && DrawerClose && (
          <DrawerClose className="">
            <Button className="bg-white text-[#344054] border border-[#D0D5DD] hover:bg-[#F6F8F9] hover:text-[#344054]">
              Cancel
            </Button>
          </DrawerClose>
        )}
        {!isEditMode && !DrawerClose && DialogClose && (
          <DialogClose className="">
            <Button className="bg-white text-[#344054] border border-[#D0D5DD] hover:bg-[#F6F8F9] hover:text-[#344054]">
              Cancel
            </Button>
          </DialogClose>
        )}
        <Button
          type="submit"
          className=""
          onClick={handleSubmit}
          disabled={!isChanged || createLoad}
        >
          {createLoad ? (
            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
          ) : (
            <></>
          )}
          {isEditMode ? "Save changes" : "Create Chatbot"}
        </Button>
      </div>
    </div>
  );
};

export default ChatbotForm;

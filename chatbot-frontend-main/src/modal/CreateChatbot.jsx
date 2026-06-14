import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Plus, Trash2, InfoIcon } from "lucide-react";
import axios from "@/api/axios";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAuth } from "../components/AuthProvider";
import { Textarea } from "@/components/ui/textarea";

const functionTypesConfig = {
    custom: {
        label: "Custom",
        fields: [
            { name: "url", label: "Server URL", placeholder: "Enter Server URL", required: true },
        ],
    },
    calendly: {
        label: "Calendly",
        fields: [
            { name: "book_url", label: "Booking Page", placeholder: "Booking Page URL", required: true },
        ],
    },
};
const conventionMessages = {
    botName: "Bot name must be alphanumeric and can include underscores.",
    botDescription: "Optional: Provide a meaningful description of the bot.",
    functionName: "Function name must follow OpenAI's naming conventions (e.g., alphanumeric, underscores).",
    functionDescription: "Optional: Describe the purpose of the function.",
    variableName: "Variable name must follow OpenAI's parameter naming conventions (e.g., alphanumeric, underscores).",
    variableDescription: "Optional: Provide a brief description of the variable.",
};

const CreateChatbotModal = ({ fetchChatbots, DialogClose, setIsDialogOpen }) => {
    const session = useAuth();
    const [functions, setFunctions] = useState([]);
    const [botName, setBotName] = useState("");
    const [botDescription, setBotDescription] = useState("");
    const [model, setModel] = useState("");
    const [alert, setAlert] = useState(null);
    const [errors, setErrors] = useState({});
    const [firstMessage, setFirstMessage] = useState("");
    const [suggestions, setSuggestions] = useState([{ suggestion: "" }]);
    const [modelList, setModelList] = useState([
        { id: "gpt-4o" },
        { id: "gpt-4o-mini" },
        { id: "gpt-4-turbo" },
        { id: "gpt-4" },
        { id: "gpt-3.5-turbo" },
    ]);
    const [createLoad, setCreateLoad] = useState(false);

    const formatChatbotData = () => ({
        account: session.selectedAccount.account_id,
        name: botName,
        description: botDescription,
        botModel: model,
        functions: functions.map((func) => ({
            name: func.name,
            function_type: func.functionType,
            description: func.description,
            fields: func.fields,
            variables: func.variables.map((variable) => ({
                variableName: variable.key,
                variableDescription: variable.value,
            })),
        })),
        firstMessage,
        suggestions: suggestions.map((suggestion) => ({
            suggestion: suggestion.suggestion,
        }))
    });

    const validateOpenAIName = (name) => /^[a-zA-Z0-9_]+$/.test(name);
    const validateOpenAIDescription = (description) => description?.length > 0;

    const validateFields = () => {
        const newErrors = {};

        // Validate Bot Info
        if (!botName) {
            newErrors.botName = "Name is required and must follow OpenAI naming conventions.";
        }
        if (botDescription && !validateOpenAIDescription(botDescription)) {
            newErrors.botDescription = "Description must be valid if provided.";
        }
        if (!model) {
            newErrors.model = "Model is required.";
        }

        // Validate Functions
        functions.forEach((func, index) => {
            const funcErrors = {};
            if (!func.name || !validateOpenAIName(func.name)) {
                funcErrors.name = "Function name is required and must follow OpenAI naming conventions.";
            }
            if (func.description && !validateOpenAIDescription(func.description)) {
                funcErrors.description = "Function description must be valid if provided.";
            }
            const typeConfig = functionTypesConfig[func.functionType];
            if (typeConfig) {
                typeConfig.fields.forEach((field) => {
                    if (field.required && !func.fields[field.name]) {
                        funcErrors[field.name] = `${field.label} is required.`;
                    }
                });
            }
            func.variables.forEach((variable, varIndex) => {
                if (!variable.key || !validateOpenAIName(variable.key)) {
                    funcErrors[`variable_${varIndex}_key`] = "Variable key must follow OpenAI naming conventions.";
                }
                if (variable.value && !validateOpenAIDescription(variable.value)) {
                    funcErrors[`variable_${varIndex}_value`] = "Variable description must be valid if provided.";
                }
            });

            if (Object.keys(funcErrors).length > 0) {
                newErrors[`functions_${index}`] = funcErrors;
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleFunctionTypeChange = (index, type) => {
        const updatedFunctions = functions.map((func, i) => {
            if (i === index) {
                const typeFields = functionTypesConfig[type]?.fields || [];
                const newFields = typeFields.reduce((acc, field) => {
                    acc[field.name] = ""; // Initialize fields specific to the type
                    return acc;
                }, {});

                return {
                    ...func,
                    functionType: type,
                    fields: newFields, // Add type-specific fields
                };
            }
            return func;
        });
        setFunctions(updatedFunctions);
    };

    const handleChange = (index, field, value) => {
        const updatedFunctions = functions.map((func, i) => {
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
        setFunctions(updatedFunctions);
    };

    const handleAddVariable = (index) => {
        const updatedFunctions = functions.map((func, i) => {
            if (i === index) {
                return {
                    ...func,
                    variables: [...func.variables, { key: "", value: "" }],
                };
            }
            return func;
        });
        setFunctions(updatedFunctions);
    };

    const handleVariableChange = (index, varIndex, field, value) => {
        const updatedFunctions = functions.map((func, i) => {
            if (i === index) {
                const updatedVariables = func.variables.map((variable, vi) =>
                    vi === varIndex ? { ...variable, [field]: value } : variable
                );
                return { ...func, variables: updatedVariables };
            }
            return func;
        });
        setFunctions(updatedFunctions);
    };

    const handleRemoveVariable = (index, varIndex) => {
        const updatedFunctions = functions.map((func, i) => {
            if (i === index) {
                const updatedVariables = func.variables.filter((_, vi) => vi !== varIndex);
                return { ...func, variables: updatedVariables };
            }
            return func;
        });
        setFunctions(updatedFunctions);
    };

    const handleAddFunction = () => {
        const functionType = "custom"; // Default type
        const typeFields = functionTypesConfig[functionType]?.fields || [];
        const fields = typeFields.reduce((acc, field) => {
            acc[field.name] = ""; // Initialize fields specific to the type
            return acc;
        }, {});
        setFunctions([
            ...functions,
            { functionType, name: "", description: "", fields, variables: [] },
        ]);
    };

    const handleRemoveFunction = (index) => {
        setFunctions(functions.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateFields()) return;
        setCreateLoad(true);
        try {
            const payload = formatChatbotData();
            console.log("Payload ", payload);

            const response = await axios.post("/bot", payload, {
                headers: {
                    Authorization: `Bearer ${session.user.access_token}`,
                },
            });
            if (response.status === 201) {
                setAlert({ type: "success", message: "Chatbot created successfully!" });
                resetForm();
                fetchChatbots();
                setIsDialogOpen(false);
            } else {
                console.error(response);
            }
        } catch (error) {
            setAlert({ type: "error", message: error.message });
        }
        setCreateLoad(false);
    };

    const resetForm = () => {
        setBotName("");
        setBotDescription("");
        setModel("");
        setFunctions([{ functionType: "custom", name: "", description: "", variables: [] }]);
        setAlert(null);
        setFirstMessage("");
        setSuggestions([{ suggestion: "" }]);
    };

    return (
        <div className="space-y-4 z-[1000]">
            {alert && (
                <div
                    className={`alert ${alert.type === "error" ? "alert-error" : "alert-success"
                        }`}
                >
                    {alert.message}
                </div>
            )}
            {/* Bot Info */}
            <h3 className="text-lg font-semibold flex flex-row gap-2 items-center">Name*
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <InfoIcon className="w-4" />
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            <p className="w-40">{conventionMessages.botName}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </h3>
            <Input
                placeholder="Bot Name"
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
            />
            {errors.botName && <div className="text-red-500 text-sm">{errors.botName}</div>}

            <h3 className="text-lg font-semibold">Description</h3>
            <Textarea
                placeholder="Bot Description"
                value={botDescription}
                onChange={(e) => setBotDescription(e.target.value)}
            />
            {errors.botDescription && <div className="text-red-500 text-sm">{errors.botDescription}</div>}

            <h3 className="text-lg font-semibold">Model*</h3>
            <Select
                placeholder="Model"
                className="w-full"
                onValueChange={(e) => setModel(e)}
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Model" />
                </SelectTrigger>
                <SelectContent>
                    {modelList.map((model, i) => (
                        <SelectItem key={i} value={model.id}>
                            {model.id}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {errors.model && <div className="text-red-500 text-sm">{errors.model}</div>}
            {/* <h3 className="text-lg font-semibold">First Message</h3>
            <Textarea
                placeholder="First Message"
                value={firstMessage}
                onChange={(e) => setFirstMessage(e.target.value)}
            /> */}
            {/* Functions Section */}
            <h3 className="text-lg font-semibold">Functions</h3>
            {functions.length > 0 && functions.map((func, index) => (
                <div key={index} className="border p-4 rounded-md space-y-2">
                    <h3 className="text-base font-medium">Function Type</h3>
                    <Select
                        placeholder="Select Function Type"
                        onValueChange={(type) => handleFunctionTypeChange(index, type)}
                        value={func.functionType}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Function Type" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.keys(functionTypesConfig).map((typeKey) => (
                                <SelectItem key={typeKey} value={typeKey}>
                                    {functionTypesConfig[typeKey].label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {errors[`functions_${index}`]?.functionType && (
                        <div className="text-red-500 text-sm">
                            {errors[`functions_${index}`].functionType}
                        </div>
                    )}

                    <h3 className="text-base font-medium flex flex-row gap-2 items-center">Name*
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <InfoIcon className="w-4" />
                                </TooltipTrigger>
                                <TooltipContent >
                                    <p className="w-40">{conventionMessages.functionName}</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </h3>
                    <Input
                        placeholder="Function Name"
                        value={func.name}
                        onChange={(e) => handleChange(index, "name", e.target.value)}
                    />
                    {errors[`functions_${index}`]?.name && (
                        <div className="text-red-500 text-sm">{errors[`functions_${index}`].name}</div>
                    )}

                    <h3 className="text-base font-medium">Description</h3>
                    <Textarea
                        placeholder="Function Description"
                        value={func.description}
                        onChange={(e) => handleChange(index, "description", e.target.value)}
                    />
                    {errors[`functions_${index}`]?.description && (
                        <div className="text-red-500 text-sm">{errors[`functions_${index}`].description}</div>
                    )}

                    {/* Type-Specific Fields */}
                    {functionTypesConfig[func.functionType]?.fields.map((field) => (
                        <div key={field.name} className="space-y-2">
                            <h3 className="text-base font-medium">{field.label}</h3>
                            <Input
                                placeholder={field.placeholder}
                                value={func?.fields?.[field?.name] || ""}
                                onChange={(e) => handleChange(index, field.name, e.target.value)}
                            />
                            {errors[`functions_${index}`]?.[field.name] && (
                                <div className="text-red-500 text-sm">
                                    {errors[`functions_${index}`][field.name]}
                                </div>
                            )}
                        </div>
                    ))}


                    {/* Variables Section */}
                    <h3 className="text-base font-medium flex flex-row gap-2 items-center">Variables
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <InfoIcon className="w-4" />
                                </TooltipTrigger>
                                <TooltipContent >
                                    <p className="w-40">{conventionMessages.variableName}</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </h3>
                    {func.variables.map((variable, varIndex) => (
                        <div key={varIndex} className="flex gap-2">
                            <Input
                                placeholder="Name"
                                value={variable.key}
                                onChange={(e) =>
                                    handleVariableChange(index, varIndex, "key", e.target.value)
                                }
                            />
                            {errors[`functions_${index}`]?.[`variable_${varIndex}_key`] && (
                                <div className="text-red-500 text-sm">
                                    {errors[`functions_${index}`][`variable_${varIndex}_key`]}
                                </div>
                            )}

                            <Input
                                placeholder="Description"
                                value={variable.value}
                                onChange={(e) =>
                                    handleVariableChange(index, varIndex, "value", e.target.value)
                                }
                            />
                            {errors[`functions_${index}`]?.[`variable_${varIndex}_value`] && (
                                <div className="text-red-500 text-sm">
                                    {errors[`functions_${index}`][`variable_${varIndex}_value`]}
                                </div>
                            )}
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveVariable(index, varIndex)}
                                className="text-red-500"
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>

                    ))}

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddVariable(index)}
                        className="mt-2"
                    >
                        Add Variable
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveFunction(index)}
                        className="flex items-center text-red-500 mt-4 w-full"
                    >
                        <Trash2 className="w-4 h-4 mr-1" /> Remove Function
                    </Button>
                </div>
            ))}

            <Button
                variant="outline"
                onClick={handleAddFunction}
                className="w-full mt-4 flex items-center justify-center"
            >
                <Plus className="w-4 h-4 mr-2" /> Add Function
            </Button>

            {/* <h3 className="text-lg font-semibold">Suggestions</h3>
            {suggestions.map((suggestion, index) => (
                <Input
                    key={index}
                    placeholder="Suggestion"
                    value={suggestion.suggestion}
                    onChange={(e) => {
                        const updatedSuggestions = [...suggestions];
                        updatedSuggestions[index].suggestion = e.target.value;
                        setSuggestions(updatedSuggestions);
                    }}
                />
            ))} */}

            {/* Submit Section */}
            <div>
                <Button
                    type="submit"
                    onClick={handleSubmit}
                    className={`w-full mt-4 bg-button_primary hover:bg-blue-700`}
                    disabled={createLoad}
                >
                    {createLoad ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
                    ) : <></>} Submit
                </Button>
            </div>
        </div>
    );
};

export default CreateChatbotModal;

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, InfoIcon } from "lucide-react";
import axios from "@/api/axios";
import { useAuth } from "../../../components/AuthProvider";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";

const FormsAndParameters = ({ selectedChatbot, fetchChatbots, handleSelectChatbot }) => {
  const { toast } = useToast();
  const [isFormEnabled, setIsFormEnabled] = useState(false);
  const [parameters, setParameters] = useState([]);
  const [isChanged, setIsChanged] = useState(false);
  const session = useAuth();

  useEffect(() => {
    if (selectedChatbot) {
      setIsFormEnabled(selectedChatbot.isFormEnabled || false);
      setParameters(selectedChatbot.params || []);
    }
  }, [selectedChatbot]);

  const handleAddParameter = () => {
    setParameters((prev) => [
      ...prev,
      { name: "", description: "", field_name: "" },
    ]);
    setIsChanged(true);
  };

  const handleParameterChange = (index, field, value) => {
    setParameters((prev) => {
      const newParams = [...prev];
      newParams[index][field] = value;
      return newParams;
    });
    setIsChanged(true);
  };

  const handleRemoveParameter = (index) => {
    setParameters((prev) => prev.filter((_, i) => i !== index));
    setIsChanged(true);
  };

  const handleSave = async () => {
    try {
      console.log("Foms and parameter",JSON.stringify(selectedChatbot,null,0));
      
      const response = await axios.patch(
        `/ai-services/${selectedChatbot.provider}/assistants/${selectedChatbot.asst_id}`,
        {
          ...selectedChatbot,
          isFormEnabled,
          params: parameters,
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
          description: "Forms and parameters updated successfully",
        });
        fetchChatbots();
        handleSelectChatbot(response.data);
        setIsChanged(false);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-[#101828] font-bold text-[16px] mb-2">
          Forms and Parameters
        </h2>
        <p className="text-[#667085] text-sm">
          Configure form settings and manage parameters for your chatbot.
        </p>
      </div>

      {/* Form Enable/Disable Toggle */}
      <div className="mb-6">
        <div className="flex items-center gap-2 cursor-pointer">
          <span className="text-gray-700 text-sm">
            {isFormEnabled ? "Form Enabled" : "Form Disabled"}
          </span>
          <div
            className={`w-10 h-5 flex items-center rounded-full p-1 transition-all duration-300 ${
              isFormEnabled ? "bg-blue-500" : "bg-gray-300"
            }`}
            onClick={() => {
              setIsFormEnabled(!isFormEnabled);
              setIsChanged(true);
            }}
          >
            <div
              className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                isFormEnabled ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </div>
        </div>
      </div>

      {/* Parameters Section */}
      <div className="parameters grid w-full items-center gap-1.5 border border-[#E6EBF0] rounded-lg p-3">
        <span className="text-[#667085] flex gap-1">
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

        {parameters.length === 0 ? (
          <Button
            onClick={handleAddParameter}
            className="bg-[#F6F8F9] text-[#007AFF] hover:bg-[#007AFF] hover:text-[#F6F8F9] border border-[#E6EBF0]"
          >
            <Plus />
            Add Parameter
          </Button>
        ) : (
          <>
            {parameters.map((param, index) => (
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
                    handleParameterChange(index, "field_name", e.target.value)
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
            parameters.length === 0 ? "hidden" : ""
          }`}
        >
          <Plus />
          Add Parameter
        </Button>
      </div>

      {/* Save Button */}
      <div className="mt-6 flex justify-end">
        <Button
          onClick={handleSave}
          disabled={!isChanged}
          className="bg-[#007AFF] text-white hover:bg-[#0056b3]"
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
};

export default FormsAndParameters; 
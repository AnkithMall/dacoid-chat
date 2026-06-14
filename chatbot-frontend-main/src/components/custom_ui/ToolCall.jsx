import React, { useState } from "react";
import axios from "@/api/axios";

const ToolCall = () => {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(false);

  const availableTools = {
    calendly: {
      name: "Calendly",
      fields: [
        { id: "calendly_link", label: "Calendly URL", type: "url", placeholder: "Enter Calendly URL" },
      ],
    },
    notion: {
      name: "Notion",
      fields: [
        { id: "page_id", label: "Page ID", type: "text", placeholder: "Enter Notion Page ID" },
        { id: "api_key", label: "API Key", type: "password", placeholder: "Enter API Key" },
      ],
    },
  };

  const handleAddTool = () => {
    setTools([...tools, { toolId: "", fields: {}, properties: {} }]);
  };

  const handleRemoveTool = (index) => {
    setTools(tools.filter((_, i) => i !== index));
  };

  const handleToolChange = (index, toolId) => {
    const updatedTools = [...tools];
    updatedTools[index].toolId = toolId;
    updatedTools[index].fields = {};
    updatedTools[index].properties = {}; // Reset properties when changing the tool
    setTools(updatedTools);
  };

  const handleFieldChange = (index, fieldId, value) => {
    const updatedTools = [...tools];
    updatedTools[index].fields[fieldId] = value;
    setTools(updatedTools);
  };

  const handleAddProperty = (index) => {
    const updatedTools = [...tools];
    updatedTools[index].properties[`key_${Date.now()}`] = ""; // Default key-value pair
    setTools(updatedTools);
  };

  const handleRemoveProperty = (toolIndex, propertyKey) => {
    const updatedTools = [...tools];
    delete updatedTools[toolIndex].properties[propertyKey]; // Remove the key-value pair
    setTools(updatedTools);
  };

  const handlePropertyChange = (toolIndex, propertyKey, value, isKey = false) => {
    const updatedTools = [...tools];
    const currentProperties = updatedTools[toolIndex].properties;

    if (isKey) {
      // Handle key change
      const newProperties = {};
      Object.entries(currentProperties).forEach(([key, val]) => {
        if (key === propertyKey) {
          newProperties[value] = val; // Update the key
        } else {
          newProperties[key] = val; // Keep other properties unchanged
        }
      });
      updatedTools[toolIndex].properties = newProperties;
    } else {
      // Handle value change
      updatedTools[toolIndex].properties[propertyKey] = value;
    }

    setTools(updatedTools);
  };

  const handleSave = async () => {
    const apiEndpoint = "https://example.com/api/tools"; // Replace with your API endpoint
    const payload = tools;

    setLoading(true);
    try {
      await axios.patch(`/bot/asst_29aWAqGTXXRwY00LiDpoEryz/tools`, { tools: payload });
      alert("Tools saved successfully!");
      console.log("res",payload);
      
    } catch (error) {
      console.error("Error saving tools:", error);
      alert("Failed to save tools. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gray-100 rounded-lg shadow-md space-y-6">
      <h2 className="text-xl font-bold">Tool Call</h2>
      <div className="space-y-4">
        {tools.map((tool, index) => (
          <div
            key={index}
            className="flex flex-col space-y-4 p-4 bg-white rounded-lg shadow"
          >
            {/* Tool Selection */}
            <select
              className="border border-gray-300 rounded-md p-2 focus:outline-none"
              value={tool.toolId}
              onChange={(e) => handleToolChange(index, e.target.value)}
            >
              <option value="">Select a tool</option>
              {Object.entries(availableTools).map(([id, tool]) => (
                <option key={id} value={id}>
                  {tool.name}
                </option>
              ))}
            </select>

            {/* Dynamic Input Fields */}
            {tool.toolId &&
              availableTools[tool.toolId]?.fields.map((field) => (
                <div key={field.id} className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    className="border border-gray-300 rounded-md p-2 w-full focus:outline-none"
                    placeholder={field.placeholder}
                    value={tool.fields[field.id] || ""}
                    onChange={(e) =>
                      handleFieldChange(index, field.id, e.target.value)
                    }
                  />
                </div>
              ))}

            {/* Properties Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Properties</h3>
              {Object.entries(tool.properties)?.map(([key, value]) => (
                <div key={key} className="flex space-x-4 items-center">
                  <input
                    type="text"
                    className="border border-gray-300 rounded-md p-2 flex-1 focus:outline-none"
                    placeholder="Key"
                    value={key}
                    onChange={(e) =>
                      handlePropertyChange(index, key, e.target.value, true)
                    }
                  />
                  <input
                    type="text"
                    className="border border-gray-300 rounded-md p-2 flex-1 focus:outline-none"
                    placeholder="Value"
                    value={value}
                    onChange={(e) =>
                      handlePropertyChange(index, key, e.target.value, false)
                    }
                  />
                  <button
                    className="bg-red-500 text-white px-3 py-2 rounded-md"
                    onClick={() => handleRemoveProperty(index, key)}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                className="bg-blue-500 text-white px-3 py-2 rounded-md"
                onClick={() => handleAddProperty(index)}
              >
                Add Property
              </button>
            </div>

            {/* Remove Tool Button */}
            <button
              className="bg-red-500 text-white px-4 py-2 rounded-md mt-2"
              onClick={() => handleRemoveTool(index)}
            >
              Remove Tool
            </button>
          </div>
        ))}
      </div>
      {/* Add Tool Button */}
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded-md"
        onClick={handleAddTool}
      >
        Add Tool
      </button>
      {/* Save Button */}
      <button
        className={`${
          loading ? "bg-gray-400" : "bg-green-500"
        } text-white px-4 py-2 rounded-md mt-4`}
        onClick={handleSave}
        disabled={loading}
      >
        {loading ? "Saving..." : "Save"}
      </button>
    </div>
  );
};

export default ToolCall;

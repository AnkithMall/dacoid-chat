import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectContent,
} from "@/components/ui/select";
import axios from "@/api/axios";
// Configuration object for action types and fields
const actionConfig = {
    "insert_message": {
        fields: [
            { name: "trigger", label: "Trigger", type: "text", placeholder: "Type when to show this action button" },
            { name: "message", label: "Message", type: "text", placeholder: "Type message to be inserted" },
            { name: "button_label", label: "Button Label", type: "text", placeholder: "Enter button label" }
        ],
    },
    "send_message": {
        fields: [
            { name: "trigger", label: "Trigger", type: "text", placeholder: "Type when to show this action button" },
            { name: "message", label: "Message", type: "text", placeholder: "Type message to be inserted" },
            { name: "button_label", label: "Button Label", type: "text", placeholder: "Enter button label" }
        ],
    },
    "api_call": {
        fields: [
            { name: "trigger", label: "Trigger", type: "text", placeholder: "Type when to show this action button" },
            { name: "server_url", label: "Server URL", type: "text", placeholder: "Type Server URL" },
            { name: "button_label", label: "Button Label", type: "text", placeholder: "Enter button label" },
            { name: "method", label: "Method", type: "text", placeholder: "Enter method" },
            { name: "request_data", label: "Data", type: "text", placeholder: "Enter Request Content" },
            { name: "headers", label: "Headers", type: "text", placeholder: "Enter Headers" }
        ],
    },
    // Add new action types here
};

const ActionsDialog = ({ isOpen, onClose, asst_id ,toast,fetchActions}) => {
    const [actionType, setActionType] = useState("");
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(false);
    // Handle input changes dynamically
    const handleInputChange = (fieldName, value) => {
        setFormData((prev) => ({ ...prev, [fieldName]: value }));
    };

    const handleSubmit = async () => {
        setLoading(true);

        if (!actionType) {
            alert("Please select an action type.");
            return;
        }

        // Ensure all required fields are filled
        const missingFields = actionConfig[actionType].fields.filter(
            (field) => !formData[field.name]
        );

        if (missingFields.length > 0) {
            alert(
                `Please fill in the following fields: ${missingFields
                    .map((field) => field.label)
                    .join(", ")}`
            );
            return;
        }

        // const payload = { type: actionType, ...formData , asst_id};
        const payload = {
            asst_id,
            action_type: actionType, // Ensure correct naming for `action_type`
            trigger: formData.trigger, // Explicitly extract required fields
            label: formData.button_label,
            fields: Object.entries(formData)
              .filter(([key]) => key !== 'trigger' || key !== 'button_label') // Exclude the trigger field
              .map(([name, value]) => ({ name, value })), // Map to { name, value } format
          };
        console.log("Payload => ",payload);
        
        try {
            const response = await axios.post(`actions/create-action/${asst_id}`, payload, {
                headers: {
                  "Content-Type": "application/json",
                },
            });

            if (response.status !== 201) throw new Error("Failed to create action");
            fetchActions(asst_id);
            toast({title:"Success",description:"Action created successfully"})
            //alert("Action created successfully!");
            onClose();
        } catch (error) {
            console.error(error);
            toast({variant:"destructive",title:"Error",description:"Failed to create action"})
            //alert("Error creating action. Please try again.");
        }
        setLoading(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Actions</DialogTitle>
                    <DialogDescription>
                        Define your actions here.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 overflow-y-auto max-h-[60vh] p-4">
                    {/* Action Type Selector */}
                    <div>
                        <Label>Select Action Type</Label>
                        <Select onValueChange={setActionType}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Action Type" />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.keys(actionConfig).map((type) => (
                                    <SelectItem key={type} value={type}>
                                        {type}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Dynamic Fields */}
                    {actionType &&
                        actionConfig[actionType].fields.map((field) => (
                            <div key={field.name}>
                                <Label>{field.label}</Label>
                                <Input
                                    type={field.type}
                                    value={formData[field.name] || ""}
                                    onChange={(e) =>
                                        handleInputChange(field.name, e.target.value)
                                    }
                                    placeholder={field.placeholder}
                                />
                            </div>
                        ))}
                </div>
                <DialogFooter>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={loading}>Create Action</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ActionsDialog;

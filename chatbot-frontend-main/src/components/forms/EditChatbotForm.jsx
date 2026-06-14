import React from "react";
import ChatbotForm from "./ChatbotForm";

const EditChatbotForm = (props) => {
  return (
    <div className="h-full overflow-y-auto">
      <ChatbotForm
        {...props}
        isEditMode={true} // This is default, but being explicit for clarity
      />
    </div>
  );
};

export default EditChatbotForm;

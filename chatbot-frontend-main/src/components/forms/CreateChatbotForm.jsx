import React from "react";
import ChatbotForm from "./ChatbotForm";

const CreateChatbotForm = (props) => {
  return <ChatbotForm {...props} isEditMode={false} />;
};

export default CreateChatbotForm;

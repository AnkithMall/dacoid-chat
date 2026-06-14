import React from "react";
import KnowledgeBaseForm from "../../../components/forms/KnowledgeBaseForm";
import FAQSection from "./FAQSection";

const KnowledgeBase = ({ selectedChatbot, fetchChatbots, setChatbotList }) => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-[#101828] font-bold text-[16px] mb-2">
          Knowledge Base
        </h2>
        <p className="text-[#667085] text-sm">
          Manage your chatbot's knowledge base and frequently asked questions.
        </p>
      </div>
      <div className="space-y-6">
        <KnowledgeBaseForm
          fetchChatbots={fetchChatbots}
          chatbot={selectedChatbot}
          setChatbotList={setChatbotList}
        />
        <FAQSection />
      </div>
    </div>
  );
};

export default KnowledgeBase;

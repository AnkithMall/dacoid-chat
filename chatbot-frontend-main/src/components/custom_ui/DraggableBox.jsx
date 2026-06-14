import React, { useState } from 'react';
import { XIcon, Maximize2, Minimize2,ChevronDown,ChevronUp } from 'lucide-react'; // for the close icon
import Draggable from 'react-draggable';
import AgentChat from './AgentChat';

const DraggableBox = ({ id,thread, onClose }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [newMessageCount, setNewMessageCount] = useState(0);
  const [boxThread,setBoxThread] = useState(thread);
  const toggleExpand = () => {
    if (!isExpanded) {
      // Reset new message count when expanding
      setNewMessageCount(0);
      //scrollToBottom();
    }
    setIsExpanded((prev)=>!prev);
  };
  const handleNewMessage = () => {
    console.log("Msg Counter =>",newMessageCount+1)
    if (!isExpanded) {
      setNewMessageCount((prevCount) => prevCount + 1);
    }
  };

  return (
    <Draggable handle=".drag-handle">
      <div className="w-96 bg-white border shadow-lg rounded-lg p-4 absolute">
        <div className="drag-handle flex justify-between items-center cursor-move">
          <p className="font-semibold text-lg">{thread.lead_name} </p>
          {newMessageCount > 0 && !isExpanded && (
            <div className="absolute -top-2 -right-1 bg-red-500 text-white text-sm font-bold rounded-full h-5 w-5 flex items-center justify-center">
              {newMessageCount}
            </div>
          )}
          <div className="flex space-x-2">
            <button onClick={toggleExpand} className="text-blue-500">
              {isExpanded ? <ChevronUp /> : <ChevronDown />}
            </button>
            <button onClick={() => onClose(id,boxThread)} className="text-red-500">
              <XIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
        {/* Content that expands or collapses */}
        <AgentChat thread={thread} onNewMessage={handleNewMessage} isExpanded={isExpanded} setBoxThread={setBoxThread} />
        
      </div>
    </Draggable>
  );
};

export default DraggableBox;

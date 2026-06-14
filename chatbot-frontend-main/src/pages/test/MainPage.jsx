import React, { useState } from 'react';
import DraggableBox from '../../components/custom_ui/DraggableBox';
import { useToast } from "@/hooks/use-toast"

const MainPage = () => {
  const [boxes, setBoxes] = useState([]);
  const [boxCount, setBoxCount] = useState(0);
  const { toast } = useToast()
 
  const addNewBox = () => {
    setBoxCount((prevCount) => prevCount + 1);
    setBoxes((prevBoxes) => [
      ...prevBoxes,
      {
        id: boxCount,
        content: `This is box ${boxCount + 1}`,
      },
    ]);
    toast({
      title: "Scheduled: Catch up",
      description: "Friday, February 10, 2023 at 5:57 PM",
    })
  };

  const closeBox = (id) => {
    setBoxes((prevBoxes) => prevBoxes.filter((box) => box.id !== id));
  };

  return (
    <div className="relative min-h-screen bg-gray-100">
      <div className="p-4">
        <button
          onClick={addNewBox}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg"
        >
          Add New Box
        </button>
      </div>
      <button onClick={()=>toast({
          title: "Scheduled: Catch up",
          description: "Friday, February 10, 2023 at 5:57 PM",
        })}>toast</button>

      {boxes.map((box) => (
        <DraggableBox
          key={box.id}
          id={box.id}
          content={box.content}
          onClose={closeBox}
        />
      ))}
    </div>
  );
};

export default MainPage;

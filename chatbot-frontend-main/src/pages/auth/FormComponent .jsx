import React from "react";
import { Link } from "react-router-dom";
import { BiSolidQuoteLeft } from "react-icons/bi";

const FormComponent = ({ Form }) => {
  return (
    <div className="flex flex-col lg:flex-row max-h-screen overflow-y-scroll">
      <div className="absolute top-0 left-0 w-full lg:w-auto">
        <Link
          to={"/"}
          className="font-anta text-xl sm:text-2xl text-[#4C4D4F] py-4 px-4 sm:px-8 bg-[#F7F8F9] lg:bg-transparent border-b lg:border-none flex items-center"
        >
          DacoidChat
        </Link>
      </div>
      <div className="w-full lg:w-[50%] pt-16 lg:pt-28 p-4 lg:p-8 flex flex-col justify-center items-center mt-4 lg:mt-0">
        <div className="w-full max-w-md">{Form}</div>
      </div>

      <div className="hidden lg:flex w-[50%] bg-gray-50 relative flex-col p-8 min-h-screen lg:space-y-24">
        <div className="relative z-20">
          <BiSolidQuoteLeft className="text-left text-xl text-[#2C2C2C]" />
          <div className="max-w-2xl space-y-2 mx-4 font-inter">
            <p className="text-lg text-[#4C4D4F] leading-relaxed font-inter font-semibold">
              Build, deploy, and scale intelligent chatbots in minutes—not weeks. DacoidChat is your no-code playground for powerful AI assistants.
            </p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-px bg-[#4C4D4F]"></span>
              <span className="text-[#667085] font-normal text-sm">Dacoid Digital</span>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 flex items-center justify-end z-10">
          <img
            src="/img/signup.svg"
            alt="Chatbot preview"
            className="w-[75%] h-auto object-contain opacity-90"
          />
        </div>
      </div>
    </div>
  );
};

export default FormComponent;

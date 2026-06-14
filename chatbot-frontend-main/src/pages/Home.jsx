import React, { useEffect, useState } from "react";
import { NavigationButtons } from "../modal/waitlist-modal";

import HomeHeader from "../components/landing-page/Home-Header";
import { Button } from "../components/ui/button";
import { FaStar, FaStarHalf } from "react-icons/fa";
import { RiArrowLeftLine, RiArrowRightLine } from "react-icons/ri";
import { Check } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import HomeFooter from "../components/landing-page/Home-Footer";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthProvider";
import ContactDialog from "../components/forms/ContactUsForm";
import { Link } from "react-router-dom";

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = (buttonText) => {
    if (buttonText === "Get started") {
      if (user) {
        navigate("/login");
      } else {
        navigate("/register");
      }
    }
  };

  const Dot = () => (
    <div className="relative flex items-center justify-center w-4 h-4 flex-shrink-0">
      <div className="absolute w-4 h-4 left-0 top-1 bg-blue-200 rounded-[19px]"></div>
      <div className="absolute w-2.5 h-2.5 left-[3px] top-[7px] bg-blue-500 rounded-[15px]"></div>
    </div>
  );

  const TestimonialCard = ({ testimonials }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [itemsPerGroup, setItemsPerGroup] = useState(1);

    const groupTestimonials = (itemsPerGroup) => {
      return Array.from(
        { length: Math.ceil(testimonials.length / itemsPerGroup) },
        (_, i) => testimonials.slice(i * itemsPerGroup, (i + 1) * itemsPerGroup)
      );
    };

    const adjustItemsPerGroup = () => {
      const width = window.innerWidth;
      setItemsPerGroup(width < 640 ? 1 : width < 1024 ? 2 : 3);
    };

    useEffect(() => {
      adjustItemsPerGroup();
      window.addEventListener("resize", adjustItemsPerGroup);
      return () => window.removeEventListener("resize", adjustItemsPerGroup);
    }, []);

    const groupedTestimonials = groupTestimonials(itemsPerGroup);

    const nextSlide = () => {
      setCurrentSlide((prev) => (prev + 1) % groupedTestimonials.length);
    };

    const prevSlide = () => {
      setCurrentSlide(
        (prev) =>
          (prev - 1 + groupedTestimonials.length) % groupedTestimonials.length
      );
    };

    const renderStars = (rating) => {
      const stars = Array.from({ length: 5 }, (_, i) => {
        if (i < Math.floor(rating))
          return <FaStar key={i} className="w-5 h-5 text-blue-500" />;
        if (i === Math.floor(rating) && rating % 1 !== 0)
          return <FaStarHalf key={i} className="w-5 h-5 text-blue-500" />;
        return <FaStar key={i} className="w-5 h-5 text-gray-300" />;
      });

      return <div className="flex gap-1">{stars}</div>;
    };

    return (
      <div className="w-full max-w-6xl mx-auto px-4">
        <div className="relative">
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-300 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {groupedTestimonials.map((group, index) => (
                <div
                  key={index}
                  className="w-full flex-shrink-0 px-4 flex gap-4"
                >
                  {group.map((testimonial, idx) => (
                    <div
                      key={idx}
                      className="bg-gray-100 rounded-lg p-8 w-full sm:w-1/2 lg:w-1/3"
                    >
                      <div className="mb-4">
                        {renderStars(testimonial.rating)}
                      </div>
                      <p className="text-[#667085] mb-6">
                        "{testimonial.text}"
                      </p>
                      <div className="flex items-center">
                        <div className="w-12 h-12 rounded-full bg-gray-300 mr-4">
                          <img
                            src={testimonial.avatar}
                            alt={testimonial.author}
                          />
                        </div>
                        <div>
                          <p className="font-semibold">{testimonial.author}</p>
                          <p className="text-gray-500 text-sm">
                            {testimonial.position}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={prevSlide}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 sm:left-4"
          >
            <RiArrowLeftLine className="w-6 h-6 text-blue-500" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 sm:right-4"
          >
            <RiArrowRightLine className="w-6 h-6 text-blue-500" />
          </button>

          <div className="flex justify-center mt-8 gap-2">
            {groupedTestimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  currentSlide === index ? "bg-blue-500" : "bg-gray-300"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const PricingCard = ({ plans }) => {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-4 sm:px-8 lg:px-16">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-xl p-6 h-auto md:h-[588px] text-start ${
              plan.isPopular ? "bg-blue-600 text-white" : "bg-gray-100"
            }`}
          >
            {/* Plan Name */}
            <h3 className="text-xl font-semibold mb-6">{plan.name}</h3>

            {/* Price and Button Section */}
            <div className="border-y">
              <div className="mb-4 pt-6">
                <div className="flex items-baseline">
                  <span className="text-3xl font-bold">
                    {typeof plan.price === "number"
                      ? `$${plan.price}`
                      : plan.price}
                  </span>
                  {typeof plan.price === "number" && (
                    <span className="text-2xl font-bold ml-1">/mo</span>
                  )}
                </div>
                {plan.subText && (
                  <p
                    className={`text-sm ${
                      plan.isPopular ? "text-blue-100" : "text-gray-500"
                    }`}
                  >
                    {plan.subText}
                  </p>
                )}
              </div>

              {plan.buttonText === "Get started" ? (
                <button
                  className={`w-full py-2 px-4 rounded-lg mb-6 ${
                    plan.isPopular
                      ? "bg-white text-blue-600 hover:bg-blue-50"
                      : "bg-white text-gray-900 hover:bg-gray-100 border border-gray-200"
                  }`}
                  onClick={() => handleGetStarted(plan.buttonText)}
                >
                  {plan.buttonText}
                </button>
              ) : (
                <ContactDialog
                  trigger={
                    <button
                      className={`bg-white text-gray-900 hover:bg-gray-100 border border-gray-200 w-full py-2 px-4 rounded-lg mb-6 `}
                    >
                      {plan.buttonText}
                    </button>
                  }
                />
              )}
            </div>

            {/* Features List */}
            <ul className="space-y-4 pt-6 pb-8">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-center gap-2">
                  <Check
                    className={`w-5 h-5 ${
                      plan.isPopular ? "text-white" : "text-blue-600"
                    }`}
                  />
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  };

  const companyList = [
    {
      id: 1,
      name: "webflow",
      logo: "./logos/webflow.svg",
    },
    {
      id: 2,
      name: "relume",
      logo: "./logos/relume.svg",
    },
    {
      id: 3,
      name: "autodesk",
      logo: "./logos/autodesk.svg",
    },
    {
      id: 4,
      name: "mosiac",
      logo: "./logos/mosiac.svg",
    },
    {
      id: 5,
      name: "discord",
      logo: "./logos/discord.svg",
    },
    {
      id: 6,
      name: "duolingo",
      logo: "./logos/duolingo.svg",
    },
  ];

  const chatbotInfoList = [
    "Lightning-Fast Setup (Deployed in Under 5 Minutes)",
    "Dynamic Variable Extraction",
    "Seamless Integration with 3rd Party Tools (Zapier, Make.com)",
    "Automatic Data Routing to CRMs, Spreadsheets, and Workflows",
    "No-Code Configuration",
  ];

  const agentInfoList = [
    "Float Chat: Manage 4 Conversations Simultaneously",
    "Real-Time Conversation Monitoring",
    "Predefined Canned Responses",
    "Seamless AI-Human Handoff",
  ];

  const analyticsList = [
    "Message Usage Tracking",
    "Agent Productivity Insights",
    "AI Contribution Measurement",
  ];

  const testimonialList = [
    {
      text: "A customer testimonial that highlights features and answers potential customer doubts about your product or service. Showcase testimonials from a similar demographic to your customers.",
      author: "John Doe",
      position: "CEO, Company Name",
      rating: 5,
      avatar: "./img/sample-avatar.png",
    },
    {
      text: "A customer testimonial that highlights features and answers potential customer doubts about your product or service. Showcase testimonials from a similar demographic to your customers.",
      author: "Alice",
      position: "CEO, Company Name",
      rating: 5,
      avatar: "./img/sample-avatar.png",
    },
    {
      text: "A customer testimonial that highlights features and answers potential customer doubts about your product or service. Showcase testimonials from a similar demographic to your customers.",
      author: "Bob",
      position: "CEO, Company Name",
      rating: 5,
      avatar: "./img/sample-avatar.png",
    },
    {
      text: "A customer testimonial that highlights features and answers potential customer doubts about your product or service. Showcase testimonials from a similar demographic to your customers.",
      author: "A",
      position: "CEO, Company Name",
      rating: 5,
      avatar: "./img/sample-avatar.png",
    },
    {
      text: "A customer testimonial that highlights features and answers potential customer doubts about your product or service. Showcase testimonials from a similar demographic to your customers.",
      author: "B",
      position: "CEO, Company Name",
      rating: 5,
      avatar: "./img/sample-avatar.png",
    },
  ];

  const plansList = [
    {
      name: "Free plan",
      price: 0,
      features: [
        "1,000 messages per month",
        "Analytics",
        "Advanced Open AI models",
        "Unlimited Chatbots",
        "Chat history",
      ],
      buttonText: "Get started",
      isPopular: false,
    },
    {
      name: "Starter Plan",
      price: 29,
      subText: "Additional Agents 29$ Per month",
      features: [
        "5,000 messages per month",
        "Agent Dashboard",
        "Analytics",
        "Advanced Open AI models",
        "Unlimited Chatbots",
        "Chat history",
      ],
      buttonText: "Get started",
      isPopular: true,
    },
    {
      name: "Business Plan",
      price: 129,
      subText: "Agent @ 29$ per month",
      features: [
        "50,000 messages per month",
        "Agent Dashboard",
        "Analytics",
        "Advanced Open AI models",
        "Unlimited Chatbots",
        "Chat history",
      ],
      buttonText: "Get started",
      isPopular: false,
    },
    {
      name: "Enterprise Plan",
      price: "Custom",
      features: [
        "50,000 messages per month",
        "Customized Message limit instead",
        "Analytics",
        "Advanced Open AI models",
        "Unlimited Chatbots",
        "Chat history",
      ],
      buttonText: "Contact Us",
      isPopular: false,
    },
  ];

  const FAQsList = [
    {
      value: "item-1",
      question: "How quickly can I set up a chatbot?",
      answer:
        "You can deploy your chatbot in under 5 minutes with our lightning-fast setup process. It's designed to get you up and running quickly without hassle.",
    },
    {
      value: "item-2",
      question: "Do I need technical expertise?",
      answer:
        "No technical expertise is required. The platform is designed with no-code configuration, making it easy for anyone to set up and use without needing any programming skills.",
    },
    {
      value: "item-3",
      question: "Can I customize the chatbot's responses?",
      answer:
        "Yes, you can customize the chatbot's responses. We offer dynamic variable extraction and predefined canned responses, which allow for tailored interactions and flexible communication that meets your needs.",
    },
    {
      value: "item-4",
      question: "How secure is the platform?",
      answer:
        "The platform follows industry-standard security protocols, ensuring secure data routing and integrations with trusted tools like Zapier and Make.com. For more details, refer to our security documentation or contact support.",
    },
  ];

  const Introduction = () => {
    return (
      <div
        className="flex flex-col items-center justify-center pt-16 md:pt-28 text-center relative bg-cover md:bg-center bg-no-repeat"
        style={{ backgroundImage: "url('./img/intro-bg.svg')" }}
      >
        <div className="px-4 md:px-0">
          <h1 className="text-[#071F39] font-medium text-4xl sm:text-5xl lg:text-6xl font-gabarito text-center mx-auto">
            <span>AI-Powered Conversations,</span> <br />
            <span>Human-Powered Excellence</span>
          </h1>
          <p className="text-[#667085] text-sm sm:text-base font-inter pt-5 text-center mx-auto max-w-2xl">
            Revolutionize your customer support with an intelligent chatbot
            platform that combines cutting-edge AI with seamless human
            intervention. Boost efficiency, improve customer satisfaction, and
            scale your support effortlessly.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 pt-8">
            {user ? (
              <Link to={"/chatbot"}>
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              /* <Link to={"/login"}> <Button>Start free trial</Button> </Link> */
              <NavigationButtons user={null} />
            )}
            {/* <Button variant="ghost" className="bg-gray-200">
              Watch demo
            </Button> */}
          </div>
        </div>
        <div className="items-center md:pt-12 flex flex-col justify-center w-full pl-4 md:px-0">
          <img
            src="./img/example.svg"
            alt="Example"
            className="invisible md:visible w-full max-w-4xl"
          />
          <img
            src="./img/example-mobile.svg"
            alt="Example"
            className="md:hidden w-full max-w-4xl"
          />
        </div>
      </div>
    );
  };

  const Companies = () => {
    return (
      <div className="bg-[#F7F8F9] flex flex-col items-center justify-center py-8 md:py-16">
        <span className="text-[#667085] text-sm md:text-base pb-6 md:pb-8 text-center px-4">
          Trusted by the world's best companies
        </span>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 px-4 md:px-8">
          {companyList.map((company) => (
            <div
              key={company.value}
              className="flex items-center justify-center"
            >
              <img
                src={company.logo}
                alt={company.name}
                className="w-24 h-10 md:w-32 md:h-12 object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  const ChatbotInfo = () => {
    return (
      <div
        id="product"
        className="flex flex-col md:flex-row items-center justify-between pt-16 md:pt-28 px-4 md:px-16 lg:px-28 lg:h-[800px]"
      >
        <div className="order-1 md:order-2 my-8 md:my-0 md:ml-8 lg:ml-12 w-full md:w-[55%] lg:w-[45%]">
          <img
            src="./img/chatbot-info.svg"
            alt="chatbot info"
            className="w-full h-auto max-w-lg md:max-w-2xl lg:max-w-2xl mx-auto md:mx-0"
          />
        </div>
        <div className="order-2 md:order-1 flex flex-col items-start justify-start w-full md:w-[40%] lg:w-[45%]">
          <span className="font-gabarito font-medium text-xl md:text-2xl lg:text-3xl text-[#071F39]">
            Powerful chatbot creation
          </span>
          <span className="text-[#667085] text-sm md:text-base font-inter pt-4 md:pt-5">
            Build powerful, data-driven chatbots in minutes without coding.
            Effortlessly capture critical customer information and instantly
            route data to your favorite business tools.
          </span>
          <ul className="list-none space-y-3 pt-6">
            {chatbotInfoList.map((item, index) => (
              <li key={index} className="flex space-x-3">
                <Dot />
                <span className="text-[#667085] text-sm md:text-base font-inter">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  const AgentInfo = () => {
    return (
      <div
        id="features"
        className="flex flex-col md:flex-row items-center justify-between pt-16 md:pt-28 px-4 md:px-16 lg:px-28 lg:h-[800px]"
      >
        <div className="order-1 my-8 md:my-0 w-full md:w-[55%] lg:w-[45%]">
          <img
            src="./img/agent-info.svg"
            alt="agent info"
            className="w-full h-auto max-w-lg md:max-w-2xl lg:max-w-2xl mx-auto md:mx-0"
          />
        </div>
        <div className="order-2 flex flex-col items-start justify-start w-full md:w-[40%] lg:w-[45%] md:ml-8 lg:ml-12">
          <span className="font-gabarito font-medium text-xl md:text-2xl lg:text-3xl text-[#071F39]">
            Advanced Agent Dashboard
          </span>
          <span className="text-[#667085] text-sm md:text-base font-inter pt-4 md:pt-5">
            Empower your business with AI-driven communication tools that adapt
            to your unique needs and brand voice.
          </span>
          <ul className="list-none space-y-3 pt-6">
            {agentInfoList.map((item, index) => (
              <li key={index} className="flex space-x-3">
                <Dot />
                <span className="text-[#667085] text-sm md:text-base font-inter">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  const Analytics = () => {
    return (
      <div className="flex flex-col md:flex-row items-center justify-between pt-16 md:pt-28 px-4 md:px-16 lg:px-28 lg:h-[800px]">
        <div className="order-2 md:order-1 flex flex-col items-start justify-start w-full md:w-[40%] lg:w-[45%]">
          <span className="font-gabarito font-medium text-xl md:text-2xl lg:text-3xl text-[#071F39]">
            Comprehensive Analytics
          </span>
          <span className="text-[#667085] text-sm md:text-base font-inter pt-4 md:pt-5">
            Empower your business with AI-driven communication tools that adapt
            to your unique needs and brand voice.
          </span>
          <ul className="list-none space-y-3 pt-6">
            {analyticsList.map((item, index) => (
              <li key={index} className="flex space-x-3">
                <Dot />
                <span className="text-[#667085] text-sm md:text-base font-inter">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="order-1 md:order-2 my-8 md:my-0 md:ml-8 lg:ml-12 w-full md:w-[55%] lg:w-[45%]">
          <img
            src="./img/analytics.svg"
            alt="analytics"
            className="w-full h-auto max-w-lg md:max-w-2xl lg:max-w-2xl mx-auto md:mx-0"
          />
        </div>
      </div>
    );
  };

  const Testimonials = () => {
    return (
      <div className="bg-[#F7F8F9] flex flex-col items-center justify-center py-28">
        <h1 className="text-[#071F39] font-medium text-5xl font-gabarito text-center mx-auto pb-20">
          Customer testimonials
        </h1>
        <TestimonialCard testimonials={testimonialList} />
      </div>
    );
  };

  const Revolutionize = () => {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 md:py-28 text-center relative bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('./img/revolutionize-bg.svg')" }}
      >
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-[#071F39] font-medium text-4xl sm:text-5xl lg:text-6xl font-gabarito">
            Ready to Revolutionize Your <br className="hidden sm:block" />{" "}
            Customer Support?
          </h1>
          <p className="text-[#667085] text-sm sm:text-base font-inter pt-5 max-w-2xl mx-auto">
            Transform your customer interactions today. No credit card required
            for the free trial.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 pt-8">
            {/* <Button>Start free trial</Button> */}
             <NavigationButtons user={null} />
            {/* <Button variant="ghost" className="bg-white">
              Watch demo
            </Button> */}
          </div>
        </div>
      </div>
    );
  };

  const PricingPlan = () => {
    // const [isYearly, setIsYearly] = useState(true);

    return (
      <div
        id="pricing"
        className="flex flex-col items-center justify-center py-20 md:py-28 px-4"
      >
        <div className="w-full max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-[#071F39] text-4xl sm:text-5xl lg:text-6xl font-medium mb-4 font-gabarito">
              Pricing plan
            </h1>
            <p className="text-[#667085] text-sm sm:text-base max-w-2xl mx-auto">
              Find the perfect plan for your business, with flexible monthly or
              yearly options.
            </p>
          </div>

          {/* Billing Toggle */}
          {/* <div className="flex flex-col items-center gap-4 mb-12">
            <div className="flex items-center gap-4">
              <span
                className={`text-lg ${
                  !isYearly ? "text-gray-900" : "text-gray-500"
                }`}
              >
                Monthly
              </span>
              <button
                onClick={() => setIsYearly(!isYearly)}
                className="relative w-14 h-7 bg-blue-100 rounded-full p-1 transition-colors duration-300"
              >
                <div
                  className={`w-5 h-5 bg-blue-600 rounded-full transition-transform duration-300 ${
                    isYearly ? "translate-x-7" : ""
                  }`}
                />
              </button>
              <div className="flex items-center gap-2">
                <span
                  className={`text-lg ${
                    isYearly ? "text-gray-900" : "text-gray-500"
                  }`}
                >
                  Yearly
                </span>
                {isYearly && (
                  <span className="bg-blue-50 text-blue-600 text-sm px-3 py-1 rounded-full">
                    Save 20%
                  </span>
                )}
              </div>
            </div>
          </div> */}

          <PricingCard plans={plansList} />
          {/* Prepaid Bundle */}
          {/* <div className=" mt-8 max-w-xs mx-auto ">
            <div className="rounded-xl p-6 h-[588px] text-start bg-gray-100">
              <h3 className="text-xl font-semibold mb-6">Prepaid Bundles</h3>
              <div className="border-y">
                <div className="mb-4">
                  <div className="flex items-baseline pt-6">
                    <span className="text-3xl font-bold">$5</span>
                    <span className="text-2xl font-bold ml-1">/mo</span>
                  </div>
                  <p className="text-sm text-gray-500">Agent @ 29$ per month</p>
                </div>

                <button
                  className="w-full py-2 px-4 rounded-lg mb-6 bg-white text-gray-900 hover:bg-gray-100 transition-colors border border-gray-200"
                  onClick={() => handleGetStarted("Get Started")}
                >
                  Get started
                </button>
              </div>

              <ul className="space-y-4 pt-6 pb-8">
                <li className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-blue-600" />
                  <span className="text-sm">
                    Additional messages at $5/month
                  </span>
                </li>
              </ul>
            </div>
          </div> */}
        </div>
      </div>
    );
  };

  const FAQs = () => {
    return (
      <div className="flex flex-col items-center justify-center py-20 md:py-28 text-center px-4">
        <h1 className="text-[#071F39] text-3xl sm:text-4xl lg:text-5xl font-medium mb-10 md:mb-20 font-gabarito">
          Frequently asked questions
        </h1>

        <Accordion
          type="single"
          collapsible
          className="w-full max-w-2xl space-y-3"
        >
          {FAQsList.map((item) => (
            <AccordionItem
              key={item.value}
              value={item.value}
              className="bg-[#F6F8FA] pl-6 rounded-lg"
            >
              <AccordionTrigger className="text-left text-base text-[#667085] hover:no-underline pr-4">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-left">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    );
  };

  return (
    <div>
      <HomeHeader />
      <div className="max-h-[calc(100vh-68px)] flex flex-col  overflow-y-scroll">
        {/* Introduction */}
        <Introduction />
        {/* Companies */}
        {/* <Companies /> */}
        {/* Chatbot info */}
        <ChatbotInfo />
        {/* Agent info */}
        <AgentInfo />
        {/* Analytics */}
        <Analytics />
        {/* Testimonials */}
        {/* <Testimonials /> */}
        {/* Revolutionize */}
        <Revolutionize />
        {/* Pricing */}
        {/* <PricingPlan /> */}
        {/* FAQs */}
        <FAQs />
        {/* Footer */}
        <HomeFooter />
      </div>
    </div>
  );
};

export default Home;

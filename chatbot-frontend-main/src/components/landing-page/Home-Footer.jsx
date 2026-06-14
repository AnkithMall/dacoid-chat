import React from "react";
import { Link } from "react-router-dom";
import { HashLink } from "react-router-hash-link";

function HomeFooter() {
  const socialMedia = [
    // {
    //   name: "Facebook",
    //   link: "https://www.facebook.com/",
    //   icon: "./icons/facebook.svg",
    // },
    // {
    //   name: "Instagram",
    //   link: "https://www.instagram.com/",
    //   icon: "./icons/insta.svg",
    // },
    // {
    //   name: "X",
    //   link: "https://x.com/",
    //   icon: "./icons/x.svg",
    // },
    {
      name: "LinkedIn",
      link: "https://www.linkedin.com/company/dacoid-digital/",
      icon: "./icons/linkedin.svg",
    },
    // {
    //   name: "YouTube",
    //   link: "https://www.youtube.com/",
    //   icon: "./icons/youtube.svg",
    // },
  ];

  return (
    <footer className="bg-[#F7F8F9]">
      {/* Top Section */}
      <div className="flex flex-col md:flex-row py-10 px-6 md:py-20 md:px-10 justify-between border-b">
        {/* Brand Name */}
        <span className="font-anta text-xl text-center md:text-left mb-6 md:mb-0">
          DacoidChat
        </span>

        {/* Navigation Links */}
        <nav className="flex flex-wrap justify-center md:justify-start space-x-4 text-sm md:text-base text-gray-600 mb-6 md:mb-0">
          <HashLink
            to="#product"
            className="hover:text-gray-900"
            scroll={(el) => el.scrollIntoView({ behavior: "smooth" })}
          >
            Product
          </HashLink>
          <HashLink
            to="#features"
            className="hover:text-gray-900"
            scroll={(el) => el.scrollIntoView({ behavior: "smooth" })}
          >
            Features
          </HashLink>
          {/* <HashLink
            to="#pricing"
            className="hover:text-gray-900"
            scroll={(el) => el.scrollIntoView({ behavior: "smooth" })}
          >
            Pricing
          </HashLink> */}
        </nav>

        {/* Social Media Links */}
        <div className="flex justify-center space-x-4">
          <a href="mailto:support@dacoidchat.com">support@dacoidchat.com</a>
          {socialMedia.map((media, index) => (
            <Link key={index} to={media.link}>
              <img
                src={media.icon}
                alt={media.name}
                className="w-5 h-5 cursor-pointer"
              />
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Section */}
      <div className="flex flex-col md:flex-row justify-center items-center space-y-4 md:space-y-0 md:space-x-4 pb-10 md:pb-20 pt-6 text-sm text-gray-600">
        <p className="text-center md:text-left">
          © 2025 Dacoid Labs LLC. All rights reserved.
        </p>
        <div className="flex space-x-4">
          <Link
            to={"/privacy-policy"}
            className="underline cursor-pointer hover:text-gray-900"
          >
            Privacy Policy
          </Link>
          <Link
            to={"/terms-of-service"}
            className="underline cursor-pointer hover:text-gray-900"
          >
            Terms of Service
          </Link>
          <Link
            to={"/cookies-policy"}
            className="underline cursor-pointer hover:text-gray-900"
          >
            Cookies Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default HomeFooter;

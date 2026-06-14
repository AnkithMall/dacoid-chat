import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { RiMenuLine } from "react-icons/ri";
import { useAuth } from "../AuthProvider";
import { supabase } from "../../supabaseClient";
import { HashLink } from "react-router-hash-link";
import ContactDialog from "../forms/ContactUsForm";
import { NavigationButtons } from "../../modal/waitlist-modal"; 

const HomeHeader = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    let { error } = await supabase.auth.signOut();
    if (error) {
      console.error(error);
    } else {
      navigate("/login");
    }
  };

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="bg-gray-50 text-[#667085] shadow-md p-4 relative">
      <div className="flex justify-between items-center px-2 lg:px-10">
        {/* User Actions */}
        <div className="hidden md:flex items-center space-x-4">
          <nav className="md:flex md:space-x-6 md:p-0">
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
            <HashLink
              to="#pricing"
              className="hover:text-gray-900"
              scroll={(el) => el.scrollIntoView({ behavior: "smooth" })}
            >
              Pricing
            </HashLink>
            <ContactDialog
              trigger={
                <button className="hover:text-gray-900">Contact us</button>
              }
            />
          </nav>
        </div>

        {/* Logo */}
        <div className="lg:-left-1/2 lg:-translate-x-1/2">
          <Link to="/" className="text-xl font-anta font-normal text-black">
            DacoidChat
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center space-x-4">
          {user ? (
            <Button onClick={handleLogout} className="">
              Logout
            </Button>
          ) : (
            <Link to="/login" className="">
              <Button>Login</Button>
            </Link>
          )}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-gray-500 focus:outline-none"
          >
            <RiMenuLine className="h-6 w-6" />
          </button>
        </div>

        {/* Account */}
        <div className="hidden md:block space-x-4 ">
          {user ? (
            <Link to={"/chatbot"}>
              <Button>Go to Dashboard</Button>
            </Link>
          ) : (
            <NavigationButtons user={null} />          
            
            /* <Link to={"/register"}> <Button>Start free trial</Button> </Link> */

          )}
          {
            user && <Button
              variant="ghost"
              className="text-blue-500"
              onClick={handleLogout}
            >
              Logout
            </Button>
          }
          {/* {user ? (
            <Button
              variant="ghost"
              className="text-blue-500"
              onClick={handleLogout}
            >
              Logout
            </Button>
          ) 
          :
           (
            <Link to="/login" className="">
              <Button variant="ghost" className="text-blue-500">
                Login
              </Button>
            </Link>
          )
          } */}
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="absolute top-full left-0 right-0 bg-white p-4 shadow-md space-y-4 z-10 text-gray-600 flex flex-col items-center">
            <HashLink
              to="/#product"
              className="block py-2 text-center hover:text-gray-900"
            >
              Product
            </HashLink>
            <HashLink
              to="/#features"
              className="block py-2 text-center hover:text-gray-900"
            >
              Features
            </HashLink>
            <HashLink
              to="/#pricing"
              className="block py-2 text-center hover:text-gray-900"
            >
              Pricing
            </HashLink>
            <ContactDialog
              trigger={
                <button className="block py-2 text-center hover:text-gray-900">
                  Contact us
                </button>
              }
            />
          </div>
        )}
      </div>
    </header>
  );
};

export default HomeHeader;

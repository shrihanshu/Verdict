import React from "react";
import logo from "../Assets/logo.png";

const Navbar = () => {
  return (
    <div className="relative">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <div className="flex-shrink-0">
              <a href="/" className="text-xl font-bold text-blue-600">
                <img src={"/logo.png"} alt="" className="h-16" />
              </a>
            </div>
            {/* Simple Admin Link */}
            <div className="flex items-center space-x-4">
              <a
                href="/adminlogin"
                className="text-gray-600 hover:text-gray-800"
              >
                Admin
              </a>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
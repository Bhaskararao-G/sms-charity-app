import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-10 px-6">
      <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8">
        {/* About */}
        <div>
          <h2 className="text-xl font-bold mb-4">SPECIAL MESSAGE TO SOCIETY</h2>
          <p className="text-gray-400">
            Supporting communities through food, education, and healthcare.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
          <ul className="space-y-2 text-gray-400">
            <li>
              <a href="#home" className="hover:text-white">
                Home
              </a>
            </li>
            <li>
              <a href="#about" className="hover:text-white">
                About
              </a>
            </li>
            <li>
              <a href="#programs" className="hover:text-white">
                Programs
              </a>
            </li>
            <li>
              <a href="#contact" className="hover:text-white">
                Contact
              </a>
            </li>
          </ul>
        </div>

        {/* Social Media */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Follow Us</h3>
          <div className="flex space-x-4 text-gray-400 text-xl">
            <a href="#" className="hover:text-blue-500 transition">
              <FaFacebookF />
            </a>
            <a href="#" className="hover:text-pink-500 transition">
              <FaInstagram />
            </a>
            <a href="#" className="hover:text-sky-400 transition">
              <FaTwitter />
            </a>
            <a href="#" className="hover:text-red-500 transition">
              <FaYoutube />
            </a>
          </div>
        </div>

        {/* Logo Section */}
        <div className="flex flex-col items-start md:items-center">
          <img src="/sms-logo.png" alt="Logo" className="h-30 w-auto mb-4" />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="border-t border-gray-700 mt-8 pt-6">
        <div className="flex flex-col md:flex-row justify-between items-center text-gray-500 gap-3">
          {/* Copyright */}
          <div className="text-center md:text-left">
            © 2026 SPECIAL MESSAGE TO SOCIETY. All Rights Reserved.
          </div>

          {/* Designed By */}
          <div className="text-center md:text-right text-sm">
            Designed by{" "}
            <a
              href="https://bhitinfotech.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-green-500 transition"
            >
              BHIT Infotech
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { motion } from "framer-motion";
import { QRCodeCanvas } from "qrcode.react";

export default function Contact() {
  const upiId = "smsfoundation@icici";

  return (
    <section id="contact" className="py-20 bg-gray-100 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Title */}
        <motion.h2
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-3xl font-bold text-center mb-12"
        >
          Contact Us & Donation
        </motion.h2>

        <div className="grid md:grid-cols-2 gap-10 items-center">
          {/* Form */}
          <motion.form
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-4"
          >
            <input
              className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Name"
            />
            <input
              className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Email"
            />
            <textarea
              className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Message"
            ></textarea>

            <button
              className="bg-green-600 text-white px-6 py-3 rounded 
              hover:bg-green-700 transition duration-300 cursor-pointer"
            >
              Send Message
            </button>
          </motion.form>

          {/* QR Code (No Card) */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h3 className="text-xl font-semibold mb-4">Why Donate?</h3>
            <p className="my-4 text-gray-600 max-w-md mx-auto">
              Your donation helps us provide food, education support, medical
              aid, and emergency relief to people in need.
            </p>

            <div className="flex justify-center">
              <QRCodeCanvas
                value={`upi://pay?pa=${upiId}&pn=Charity&cu=INR`}
                size={120}
              />
            </div>

            <p className="mt-4 font-medium text-gray-700">
              UPI ID: <span className="text-green-600">{upiId}</span>
            </p>
            <p className="mt-2 text-gray-700">
              Beneficiary Name:{" "}
              <span className="font-semibold">SPECIAL MESSAGE TO SOCIETY</span>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

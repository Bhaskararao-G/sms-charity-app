import { QRCodeCanvas } from "qrcode.react";

const upiId = "smsfoundation@icici";

export default function Contact() {
  return (
    <section id="contact" className="home-section home-contact" aria-labelledby="contact-title">
      <div className="home-wrap">
        <h2 id="contact-title">Contact Us &amp; Donation</h2>

        <div className="home-contact__grid">
          <form className="home-contact__form">
            <label>
              <span>Name</span>
              <input type="text" autoComplete="name" />
            </label>
            <label>
              <span>Email</span>
              <input type="email" autoComplete="email" />
            </label>
            <label>
              <span>Message</span>
              <textarea rows={4} />
            </label>
            <button type="submit" className="home-button">Send Message</button>
          </form>

          <div className="home-donation">
            <h3>Why Donate?</h3>
            <p>
              Your donation helps us provide food, education support, medical
              aid, and emergency relief to people in need.
            </p>
            <div className="home-donation__qr">
              <QRCodeCanvas
                value={`upi://pay?pa=${upiId}&pn=Charity&cu=INR`}
                size={132}
                title="Scan to donate with UPI"
              />
            </div>
            <dl>
              <dt>UPI ID</dt>
              <dd>{upiId}</dd>
              <dt>Beneficiary Name</dt>
              <dd>SPECIAL MESSAGE TO SOCIETY</dd>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

import { QRCodeCanvas } from "qrcode.react";
import { Card, Form } from "react-bootstrap";
import SButton from "../shared/Button/Button";

const upiId = "smsfoundation@icici";

export default function Contact() {
  return (
    <section id="contact" className="home-section home-contact" aria-labelledby="contact-title">
      <div className="home-wrap">
        <h2 id="contact-title">Contact Us &amp; Donation</h2>

        <div className="home-contact__grid">
          <Form className="home-contact__form">
            <Form.Group controlId="contact-name">
              <Form.Label>Name</Form.Label>
              <Form.Control type="text" autoComplete="name" />
            </Form.Group>
            <Form.Group controlId="contact-email">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" autoComplete="email" />
            </Form.Group>
            <Form.Group controlId="contact-message">
              <Form.Label>Message</Form.Label>
              <Form.Control as="textarea" rows={4} />
            </Form.Group>
            <SButton type="submit" variant="home" className="home-button" label="Send Message" />
          </Form>

          <Card className="home-donation">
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
          </Card>
        </div>
      </div>
    </section>
  );
}

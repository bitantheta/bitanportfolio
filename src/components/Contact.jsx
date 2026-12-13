import { useState } from "react";
import "./Contact.css";

const email = "bitanmukherjeee@gmail.com";

export default function Contact({ resumeUrl }) {
  const [message, setMessage] = useState("");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Email copied.");
    } catch {
      setMessage("Select the email address to copy it manually.");
    }
  }

  return (
    <footer id="contact" aria-labelledby="contact-title">
      <div className="contact-line">
        <span>Contact</span>
        <span>Kolkata, India</span>
      </div>
      <h2 id="contact-title">
        <a
          href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Let’s talk. Compose an email to Bitan in Gmail (new tab)"
          title="Compose in Gmail"
        >
          <span>Let’s talk<span className="contact-dot">.</span></span>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="50" fill="currentColor" />
            <path d="M29 71 71 29M30 29h41v41" fill="none" stroke="#141412" strokeWidth="7" />
          </svg>
        </a>
      </h2>
      <div className="contact-actions">
        <div>
          <a className="contact-address" href={"mailto:" + email}>{email}</a>
          <button type="button" onClick={copyEmail}>Copy email</button>
          <p role="status">{message}</p>
        </div>
        <nav aria-label="Profiles and résumé">
          <a href="https://www.linkedin.com/in/bitanmukherjee/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a href="https://github.com/Glitched404" target="_blank" rel="noreferrer">GitHub ↗</a>
          <a href={resumeUrl} target="_blank" rel="noreferrer">CV ↗</a>
        </nav>
      </div>
      <div className="contact-line">
        <span>© {new Date().getFullYear()} Bitan Mukherjee</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}

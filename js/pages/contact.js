/* ==========================================================
   CONTACT: builds a WhatsApp message from a short form and
   opens WhatsApp with it ready to send. Nothing is stored or
   sent anywhere else.
   ========================================================== */
import { initSite } from "./site.js";
import { WHATSAPP_NUMBER } from "../store/config.js";

initSite();

const form = document.getElementById("contact-form");
const preview = document.getElementById("c-preview");
const msgField = document.getElementById("c-msg-field");
const msg = document.getElementById("c-msg");

function compose() {
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const ref = String(data.get("ref") || "").trim();
  const body = String(data.get("message") || "").trim();
  const lines = [
    `Hi Nature's Treat! ${data.get("topic")}.`,
    name ? `Name: ${name}` : "",
    ref ? `Order: ${ref}` : "",
    "",
    body || "…",
  ];
  return lines.filter((l, i) => l !== "" || i === 3).join("\n");
}

const update = () => (preview.textContent = compose());
form.addEventListener("input", () => {
  if (msg.value.trim()) {
    msgField.removeAttribute("data-invalid");
    msg.removeAttribute("aria-invalid");
  }
  update();
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!msg.value.trim()) {
    msgField.setAttribute("data-invalid", "");
    msg.setAttribute("aria-invalid", "true");
    msg.setAttribute("aria-describedby", "c-msg-error");
    msg.focus();
    return;
  }
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(compose())}`, "_blank", "noopener");
});
update();

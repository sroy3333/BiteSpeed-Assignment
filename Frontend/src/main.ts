// src/main.ts
import { identifyContact, deleteContact } from "./contactAPI.js";

function $(id: string) {
  return document.getElementById(id) as HTMLElement | null;
}

const form = $("identify-form") as HTMLFormElement;
const statusEl = $("status") as HTMLParagraphElement;
const resultEl = $("result") as HTMLElement;
const primaryIdEl = $("primaryId") as HTMLElement;
const emailsEl = $("emails") as HTMLElement;
const phonesEl = $("phones") as HTMLElement;
const secondariesEl = $("secondaries") as HTMLElement;
const submitBtn = $("submit-btn") as HTMLButtonElement;
const emailInput = $("email") as HTMLInputElement;
const phoneInput = $("phoneNumber") as HTMLInputElement;
const deleteBtn = document.createElement("button");
deleteBtn.textContent = "Delete Contact";
deleteBtn.classList.add("danger", "hidden");
resultEl?.appendChild(deleteBtn);

function showStatus(message: string) {
  if (statusEl) statusEl.textContent = message;
}

function clearResult() {
  if (resultEl) resultEl.classList.add("hidden");
  if (primaryIdEl) primaryIdEl.textContent = "";
  if (emailsEl) emailsEl.textContent = "";
  if (phonesEl) phonesEl.textContent = "";
  if (secondariesEl) secondariesEl.textContent = "";
  deleteBtn.classList.add("hidden");
}

function showResult(contact: any) {
  if (!resultEl) return;
  resultEl.classList.remove("hidden");
  primaryIdEl.textContent = String(contact.primaryContactId ?? "");
  emailsEl.textContent = (contact.emails ?? []).join(", ");
  phonesEl.textContent = (contact.phoneNumbers ?? []).join(", ");
  secondariesEl.textContent = (contact.secondaryContactIds ?? []).join(", ");

  deleteBtn.classList.remove("hidden");
  deleteBtn.onclick = async () => {
    try {
      showStatus("Deleting...");
      await deleteContact(contact.primaryContactId);
      clearResult();
      showStatus("Contact deleted successfully");
      deleteBtn.classList.add("hidden");
    } catch (err) {
      console.error(err);
      showStatus("Error deleting contact: " + ((err as Error).message ?? "unknown"));
    }
  };
}

if (form) {
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    clearResult();
    showStatus("");
    submitBtn.disabled = true;

    const email = emailInput.value.trim() || null;
    const phone = phoneInput.value.trim() || null;

    if (!email && !phone) {
      showStatus("Please provide at least an email or a phone number.");
      submitBtn.disabled = false;
      return;
    }

    try {
      showStatus("Processing...");
      const res = await identifyContact(email, phone);
      showResult(res.contact);
      showStatus("Done");
      emailInput.value = "";
      phoneInput.value = "";
    } catch (err) {
      console.error(err);
      showStatus("Error: " + ((err as Error).message ?? "unknown"));
    } finally {
      submitBtn.disabled = false;
    }
  });
}
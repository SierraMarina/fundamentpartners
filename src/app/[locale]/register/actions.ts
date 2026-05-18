"use server";

import sgMail from "@sendgrid/mail";

const TO_EMAIL = "verwijzingen@fundamentpartners.nl";

export type RegisterFormData = {
  firstName: string;
  middleName?: string;
  lastName: string;
  initials: string;
  birthDate: string;
  gender: string;
  maritalStatus: string;
  phone: string;
  email: string;
  streetName: string;
  houseNumber: string;
  addition?: string;
  postalCode: string;
  city: string;
  country: string;
  bsn: string;
  documentType: string;
  documentNumber: string;
  gpLastName: string;
  practice: string;
  gpStreetName: string;
  gpHouseNumber: string;
  gpAddition?: string;
  gpPostalCode: string;
  gpCity: string;
  gpCountry: string;
};

function buildEmailHtml(data: RegisterFormData): string {
  const row = (label: string, value: string) =>
    value
      ? `<tr><td style="padding:6px 12px 6px 0;vertical-align:top;font-weight:600;color:#333;">${label}</td><td style="padding:6px 0;">${escapeHtml(value)}</td></tr>`
      : "";

  const section = (title: string, rows: string) =>
    rows
      ? `<h3 style="margin:20px 0 8px;font-size:16px;color:#5b7069;">${escapeHtml(title)}</h3><table style="border-collapse:collapse;">${rows}</table>`
      : "";

  const general = section(
    "Algemene gegevens",
    [
      row("Voornaam", data.firstName),
      row("Tussenvoegsel", data.middleName ?? ""),
      row("Achternaam", data.lastName),
      row("Voorletters", data.initials),
      row("Geboortedatum", data.birthDate),
      row("Geslacht", data.gender),
      row("Burgerlijke staat", data.maritalStatus),
      row("Telefoonnummer", data.phone),
      row("E-mailadres", data.email),
    ].join(""),
  );
  const address = section(
    "Adresgegevens",
    [
      row("Straatnaam", data.streetName),
      row("Huisnummer", data.houseNumber),
      row("Toevoeging", data.addition ?? ""),
      row("Postcode", data.postalCode),
      row("Plaats", data.city),
      row("Land", data.country),
    ].join(""),
  );
  const identity = section(
    "Identiteitsgegevens",
    [
      row("BSN", data.bsn),
      row("Documenttype", data.documentType),
      row("Documentnummer", data.documentNumber),
    ].join(""),
  );
  const gp = section(
    "Huisarts",
    [
      row("Achternaam", data.gpLastName),
      row("Praktijk", data.practice),
      row("Straatnaam", data.gpStreetName),
      row("Huisnummer", data.gpHouseNumber),
      row("Toevoeging", data.gpAddition ?? ""),
      row("Postcode", data.gpPostalCode),
      row("Plaats", data.gpCity),
      row("Land", data.gpCountry),
    ].join(""),
  );

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Aanmelding</title></head>
<body style="font-family:sans-serif;font-size:14px;line-height:1.5;color:#222;max-width:600px;margin:0 auto;padding:20px;">
  <p>Er is een nieuwe aanmelding ontvangen via het formulier op de website.</p>
  ${general}
  ${address}
  ${identity}
  ${gp}
</body>
</html>
  `.trim();
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildConfirmationEmailHtml(data: RegisterFormData): string {
  const name = [data.firstName, data.middleName, data.lastName]
    .filter(Boolean)
    .join(" ");
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Bevestiging aanmelding</title></head>
<body style="font-family:sans-serif;font-size:14px;line-height:1.6;color:#222;max-width:600px;margin:0 auto;padding:20px;">
  <p>Beste ${escapeHtml(name || "aanmelder")},</p>
  <p>Hartelijk dank voor uw aanmelding. Wij hebben uw gegevens in goede orde ontvangen.</p>
  <p>Wij nemen zo spoedig mogelijk contact met u op.</p>
  <p>Met vriendelijke groet,<br/>Het team van Fundament Partners GGZ</p>
</body>
</html>
  `.trim();
}

export type VerwijzingAttachment = { filename: string; content: string };

export async function submitRegisterForm(
  data: RegisterFormData,
  verwijzingAttachment?: VerwijzingAttachment | null,
): Promise<{ success: boolean; error?: string }> {
  const rawKey = process.env.SENDGRID_API_KEY;
  const apiKey = typeof rawKey === "string" ? rawKey.trim() : "";
  const fromEmail =
    process.env.SENDGRID_FROM_EMAIL ?? "verwijzingen@fundamentpartners.nl";

  if (!apiKey) {
    console.error(
      "SENDGRID_API_KEY is not set. Check .env in the project root and restart the dev server.",
    );
    return { success: false, error: "Email is not configured." };
  }

  if (!apiKey.startsWith("SG.")) {
    console.error(
      "SENDGRID_API_KEY should start with 'SG.'. Check for quotes or extra spaces in .env (use SENDGRID_API_KEY=SG.xxx without quotes).",
    );
  }

  sgMail.setApiKey(apiKey);

  const from = { email: fromEmail, name: "Fundament Partners GGZ" };

  const adminEmailPayload: Parameters<typeof sgMail.send>[0] = {
    to: TO_EMAIL,
    from: { ...from, name: "Fundament Partners GGZ Aanmelding" },
    subject: `Nieuwe aanmelding: ${data.firstName} ${data.lastName}`,
    html: buildEmailHtml(data),
  };
  if (verwijzingAttachment?.filename && verwijzingAttachment?.content) {
    adminEmailPayload.attachments = [
      {
        content: verwijzingAttachment.content,
        filename: verwijzingAttachment.filename,
      },
    ];
  }

  try {
    await Promise.all([
      sgMail.send(adminEmailPayload),
      data.email.trim()
        ? sgMail.send({
            to: data.email.trim(),
            from,
            subject: "Bevestiging aanmelding - Fundament Partners GGZ",
            html: buildConfirmationEmailHtml(data),
          })
        : Promise.resolve(),
    ]);
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    const response =
      err && typeof err === "object" && "response" in err
        ? (err as { response?: { statusCode?: number } }).response
        : undefined;
    const statusCode = response?.statusCode;
    console.error("SendGrid error:", err);

    if (statusCode === 401 || message.toLowerCase().includes("unauthorized")) {
      console.error(
        "SendGrid 401: API key may be invalid, expired, or lack Mail Send permission. From address must be verified in SendGrid.",
      );
      return {
        success: false,
        error:
          "E-mail kon niet worden verzonden. De verzendservice weigert het verzoek (controleer of de API-sleutel geldig is en het afzenderadres in SendGrid geverifieerd is).",
      };
    }

    return {
      success: false,
      error:
        "Het verzenden is mislukt. Probeer het later opnieuw of neem contact met ons op.",
    };
  }
}

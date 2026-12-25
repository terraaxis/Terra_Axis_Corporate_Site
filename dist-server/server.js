// server.ts
import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path2 from "node:path";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import multer from "multer";

// server/validations/enquiry.ts
import { z } from "zod";

// src/data/quotationOptions.ts
var REQUIREMENT_TYPES = [
  {
    id: "minerals",
    title: "Minerals & Commodity Trading",
    description: "Bulk or bagged enquiries for Sulphur, Chrome Ore, Bitumen, Urea, Manganese Ore, Iron Ore and custom minerals."
  },
  {
    id: "china",
    title: "Sourcing on Demand",
    description: "Requirement-based procurement, supplier coordination and custom manufacturing enquiries."
  },
  {
    id: "technical",
    title: "Technical Services",
    description: "MEP installation, maintenance, interior finishing, renovations and building cleaning across the UAE."
  },
  {
    id: "other",
    title: "Other Business Requirements",
    description: "General partnerships, multi-entity enquiries or custom commercial requests."
  }
];
var CONTACT_ENQUIRY_TYPES = [
  "General Enquiry",
  "Mineral and Commodity Trading",
  "Technical Services",
  "Sourcing on Demand",
  "Business Partnership",
  "Supplier Registration Enquiry",
  "Existing Order Enquiry",
  "Feedback",
  "Other"
];
var CONTACT_METHODS = ["Email", "Telephone", "WhatsApp"];
var UPLOAD_LIMITS = {
  maxFileSizeBytes: 10 * 1024 * 1024,
  // 10 MB per file
  maxFiles: 5,
  maxTotalBytes: 25 * 1024 * 1024,
  // 25 MB total
  allowedExtensions: [".pdf", ".jpg", ".jpeg", ".png", ".webp", ".doc", ".docx", ".xls", ".xlsx"],
  allowedMimeTypes: [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ]
};

// server/validations/enquiry.ts
var requirementTypeValues = REQUIREMENT_TYPES.map((r) => r.id);
var contactMethodValues = [...CONTACT_METHODS];
var contactEnquiryValues = [...CONTACT_ENQUIRY_TYPES];
var contactPayloadSchema = z.strictObject({
  fullName: z.string().trim().min(2).max(120),
  companyName: z.string().trim().max(150).optional().default(""),
  email: z.string().trim().email().max(180),
  dialCode: z.string().trim().min(1).max(10),
  mobile: z.string().trim().min(5).max(30),
  country: z.string().trim().min(2).max(100),
  businessEntity: z.enum(["global-resources", "gulf-minerals", "technical-services", "group"]),
  enquiryType: z.enum(contactEnquiryValues),
  subject: z.string().trim().min(2).max(180),
  message: z.string().trim().min(5).max(4e3),
  privacyConsent: z.literal(true),
  website: z.string().max(0).optional().default(""),
  // Honeypot must be empty
  formStartedAt: z.number().finite()
});
var mineralLineSchema = z.strictObject({
  productSlug: z.string().trim().min(1).max(80),
  productName: z.string().trim().min(1).max(120),
  customProductName: z.string().trim().max(120).optional().default(""),
  grade: z.string().trim().max(100),
  gradeNotes: z.string().trim().max(500).optional().default(""),
  quantity: z.number().finite().positive().max(1e8),
  unit: z.string().trim().max(60),
  packaging: z.string().trim().max(60),
  purchaseFrequency: z.string().trim().max(60),
  deliveryTimeline: z.string().trim().max(60),
  deliveryDate: z.string().trim().max(40).optional().default(""),
  certificates: z.string().trim().max(60)
});
var chinaLineSchema = z.strictObject({
  productName: z.string().trim().min(1).max(180),
  quantity: z.union([z.string(), z.number()]),
  unit: z.string().trim().max(60),
  preferredBrand: z.string().trim().max(120).optional().default(""),
  customisation: z.string().trim().max(40),
  sampleRequired: z.string().trim().max(40),
  targetBudget: z.string().trim().max(60).optional().default(""),
  currency: z.string().trim().max(16).optional().default("USD"),
  referenceUrl: z.string().trim().max(500).refine((v) => !v || /^https?:\/\/.+/i.test(v), "URL must start with http:// or https://").optional().default("")
});
var quotationPayloadSchema = z.strictObject({
  requirementType: z.enum(requirementTypeValues),
  customer: z.strictObject({
    customerType: z.enum(["Business", "Individual"]),
    fullName: z.string().trim().min(2).max(120),
    companyName: z.string().trim().max(150).optional().default(""),
    email: z.string().trim().email().max(180),
    dialCode: z.string().trim().min(1).max(10),
    mobile: z.string().trim().min(5).max(30),
    country: z.string().trim().min(2).max(100),
    city: z.string().trim().max(100).optional().default(""),
    preferredContactMethod: z.enum(contactMethodValues),
    remarks: z.string().trim().max(3e3).optional().default(""),
    privacyConsent: z.literal(true)
  }),
  minerals: z.strictObject({
    entity: z.enum(["global-resources", "gulf-minerals", "recommend"]),
    lines: z.array(mineralLineSchema).min(1).max(20),
    shipping: z.strictObject({
      destinationCountry: z.string().trim().max(100),
      destinationCity: z.string().trim().max(120).optional().default(""),
      destinationPort: z.string().trim().max(120).optional().default(""),
      preferredOrigin: z.string().trim().max(100),
      preferredFreight: z.string().trim().max(60),
      preferredIncoterm: z.string().trim().max(40),
      namedPlace: z.string().trim().max(120).optional().default("")
    })
  }).optional(),
  china: z.strictObject({
    category: z.string().trim().max(100),
    lines: z.array(chinaLineSchema).min(1).max(20),
    delivery: z.strictObject({
      destinationCountry: z.string().trim().max(100),
      destinationCity: z.string().trim().max(120).optional().default(""),
      preferredFreight: z.string().trim().max(60),
      requiredDate: z.string().trim().max(40).optional().default(""),
      purchaseFrequency: z.string().trim().max(60),
      additionalRequirements: z.string().trim().max(2e3).optional().default("")
    })
  }).optional(),
  technical: z.strictObject({
    entity: z.literal("technical-services"),
    services: z.array(
      z.strictObject({
        slug: z.string().trim().min(1).max(120),
        name: z.string().trim().min(1).max(160),
        scopeDetails: z.string().trim().max(1e3).optional().default("")
      })
    ).min(1).max(25),
    property: z.strictObject({
      propertyType: z.string().trim().max(80),
      emirate: z.string().trim().max(80),
      community: z.string().trim().max(160).optional().default("")
    }),
    workType: z.string().trim().max(80),
    scheduling: z.strictObject({
      preferredDate: z.string().trim().max(40).optional().default(""),
      timeSlot: z.string().trim().max(80),
      siteVisit: z.string().trim().max(40),
      materialSupply: z.string().trim().max(60),
      urgency: z.string().trim().max(60)
    })
  }).optional(),
  other: z.strictObject({
    category: z.string().trim().max(100),
    preferredEntity: z.string().trim().max(80),
    subject: z.string().trim().min(2).max(180),
    description: z.string().trim().min(5).max(4e3),
    estimatedScale: z.string().trim().max(200).optional().default(""),
    location: z.string().trim().max(200).optional().default(""),
    expectedTimeline: z.string().trim().max(120).optional().default("")
  }).optional(),
  website: z.string().max(0).optional().default(""),
  // Honeypot must be empty
  formStartedAt: z.number().finite()
}).superRefine((data, ctx) => {
  if (data.customer.customerType === "Business" && !data.customer.companyName.trim()) {
    ctx.addIssue({
      code: "custom",
      path: ["customer", "companyName"],
      message: "Company name is required for Business enquiries."
    });
  }
  if (data.requirementType === "minerals" && !data.minerals) {
    ctx.addIssue({ code: "custom", path: ["minerals"], message: "Minerals details are required." });
  }
  if (data.requirementType === "china" && !data.china) {
    ctx.addIssue({ code: "custom", path: ["china"], message: "China sourcing details are required." });
  }
  if (data.requirementType === "technical" && !data.technical) {
    ctx.addIssue({ code: "custom", path: ["technical"], message: "Technical service details are required." });
  }
  if (data.requirementType === "other" && !data.other) {
    ctx.addIssue({ code: "custom", path: ["other"], message: "Requirement details are required." });
  }
});

// server/utils/reference.ts
import crypto from "node:crypto";
var UNAMBIGUOUS_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function getDubaiDateStamp(date = /* @__PURE__ */ new Date()) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dubai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  return formatter.format(date).replace(/-/g, "");
}
function getDubaiTimestampLabel(date = /* @__PURE__ */ new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai",
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date) + " GST (Asia/Dubai)";
}
function generateReference(kind, date = /* @__PURE__ */ new Date()) {
  const datePart = getDubaiDateStamp(date);
  let suffix = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i += 1) {
    suffix += UNAMBIGUOUS_ALPHABET[bytes[i] % UNAMBIGUOUS_ALPHABET.length];
  }
  return `TAG-${kind}-${datePart}-${suffix}`;
}
function escapeHtml(input) {
  return String(input ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// server/utils/fileValidator.ts
import path from "node:path";
var ALLOWED_EXTENSIONS = /* @__PURE__ */ new Set([
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx"
]);
var ALLOWED_MIME_TYPES = /* @__PURE__ */ new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
]);
var MAX_FILES = 5;
var MAX_TOTAL_BYTES = 25 * 1024 * 1024;
function getSafeExtension(originalName) {
  return path.extname(originalName).toLowerCase();
}
function sanitizeAttachmentFilename(originalName, index) {
  const ext = getSafeExtension(originalName);
  const base = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 48) || "attachment";
  return `${index + 1}_${base}${ext}`;
}
function hasValidMagicBytes(buffer, ext) {
  if (buffer.length < 4) return false;
  switch (ext) {
    case ".pdf":
      return buffer.subarray(0, 4).toString("ascii") === "%PDF";
    case ".jpg":
    case ".jpeg":
      return buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255;
    case ".png":
      return buffer[0] === 137 && buffer[1] === 80 && buffer[2] === 78 && buffer[3] === 71;
    case ".webp":
      return buffer.length >= 12 && buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
    case ".docx":
    case ".xlsx":
      return buffer[0] === 80 && buffer[1] === 75 && buffer[2] === 3 && buffer[3] === 4;
    case ".doc":
    case ".xls":
      return buffer.length >= 8 && buffer[0] === 208 && buffer[1] === 207 && buffer[2] === 17 && buffer[3] === 224;
    default:
      return false;
  }
}
function validateServerUploadedFile(file, maxFileBytes) {
  const ext = getSafeExtension(file.originalname);
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return { ok: false, error: `Unsupported file extension: ${ext || "unknown"}` };
  }
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return { ok: false, error: `Unsupported file MIME type: ${file.mimetype}` };
  }
  if (file.size > maxFileBytes) {
    return { ok: false, error: `File "${file.originalname}" exceeds size limit.` };
  }
  if (!hasValidMagicBytes(file.buffer, ext)) {
    return { ok: false, error: `File "${file.originalname}" failed content signature verification.` };
  }
  return { ok: true };
}

// server/services/emailService.ts
import nodemailer from "nodemailer";
import { Resend } from "resend";
function isEmailConfigured() {
  const provider = (process.env.EMAIL_PROVIDER || "resend").toLowerCase();
  const recipient = process.env.ENQUIRY_RECIPIENT;
  const from = process.env.EMAIL_FROM;
  if (!recipient) {
    return { configured: false, provider, reason: "ENQUIRY_RECIPIENT is not configured." };
  }
  if (!from) {
    return { configured: false, provider, reason: "EMAIL_FROM is not configured." };
  }
  if (provider === "resend") {
    if (!process.env.RESEND_API_KEY) {
      return { configured: false, provider, reason: "RESEND_API_KEY is not configured." };
    }
    return { configured: true, provider };
  }
  if (provider === "smtp" || provider === "brevo") {
    const host = process.env.SMTP_HOST || (provider === "brevo" ? "smtp-relay.brevo.com" : "");
    if (!host || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return { configured: false, provider, reason: "SMTP credentials are incomplete." };
    }
    return { configured: true, provider };
  }
  return { configured: false, provider, reason: `Unsupported EMAIL_PROVIDER: ${provider}` };
}
async function sendOnce(email) {
  const status = isEmailConfigured();
  if (!status.configured) {
    throw new Error(`EMAIL_NOT_CONFIGURED: ${status.reason}`);
  }
  const from = process.env.EMAIL_FROM;
  if (status.provider === "resend") {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from,
      to: [email.to],
      replyTo: email.replyTo,
      subject: email.subject,
      html: email.html,
      text: email.text,
      attachments: email.attachments?.map((a) => ({
        filename: a.filename,
        content: a.content
      }))
    });
    if (error) {
      throw new Error(`RESEND_ERROR: ${error.message}`);
    }
    return;
  }
  const smtpHost = process.env.SMTP_HOST || (status.provider === "brevo" ? "smtp-relay.brevo.com" : "");
  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    connectionTimeout: 8e3,
    greetingTimeout: 8e3,
    socketTimeout: 1e4,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
  await transporter.sendMail({
    from,
    to: email.to,
    replyTo: email.replyTo,
    subject: email.subject,
    html: email.html,
    text: email.text,
    attachments: email.attachments?.map((a) => ({
      filename: a.filename,
      content: a.content,
      contentType: a.contentType
    }))
  });
}
async function sendWithRetry(email, attempts = 3) {
  let lastError;
  for (let i = 0; i < attempts; i += 1) {
    try {
      await sendOnce(email);
      return;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : "";
      if (msg.startsWith("EMAIL_NOT_CONFIGURED") || msg.includes("EAUTH") || msg.includes("535 ") || msg.includes("525 ")) {
        throw err;
      }
      if (i < attempts - 1) {
        const delayMs = 400 * Math.pow(2, i);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}
async function sendSubmissionEmails(internalEmail, ackEmail) {
  const [internalResult, ackResult] = await Promise.allSettled([
    sendWithRetry(internalEmail, 3),
    sendWithRetry(ackEmail, 2)
  ]);
  const toReason = (err) => err instanceof Error ? err.message.slice(0, 200) : "Email delivery failed";
  return {
    internalSent: internalResult.status === "fulfilled",
    ackSent: ackResult.status === "fulfilled",
    internalError: internalResult.status === "rejected" ? toReason(internalResult.reason) : void 0,
    ackError: ackResult.status === "rejected" ? toReason(ackResult.reason) : void 0
  };
}

// server/templates/emailTemplates.ts
var ENTITY_LABELS = {
  "global-resources": "Terra Axis Global Resources (UAE)",
  "gulf-minerals": "Gulf Minerals International Trading LLC (Oman)",
  "technical-services": "Terra Axis Technical Services (UAE)",
  recommend: "Recommend the Appropriate Entity",
  group: "Terra Axis Group"
};
function renderShell(title, bodyRowsHtml) {
  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#F6F8F7;font-family:Arial,Helvetica,sans-serif;color:#172227;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F6F8F7;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;width:100%;background:#FFFFFF;border:1px solid #E1E6E8;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background:#004E54;padding:20px 28px;border-bottom:3px solid #C89211;">
              <p style="margin:0;font-size:18px;font-weight:700;color:#FFFFFF;">Terra Axis Group</p>
              <p style="margin:4px 0 0;font-size:12px;color:#EAF2F2;">${escapeHtml(title)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;font-size:14px;line-height:1.55;color:#172227;">
              ${bodyRowsHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#EAF2F2;padding:16px 28px;font-size:12px;color:#33454A;border-top:1px solid #D5E2E2;">
              Terra Axis Group \xB7 Dubai, United Arab Emirates \xB7 +971 58 642 5788 \xB7 admin@terraaaxisgroup.com
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
function buildInternalContactEmail(reference, payload, fileNames) {
  const entityLabel = ENTITY_LABELS[payload.businessEntity] || payload.businessEntity;
  const submittedAt = getDubaiTimestampLabel();
  const subject = `[Terra Axis Group] New Enquiry | ${payload.enquiryType} | ${reference}`;
  const html = renderShell(
    `New Contact Enquiry \u2014 ${reference}`,
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;">
      <tr><td style="width:180px;font-weight:700;color:#004E54;">Reference</td><td>${escapeHtml(reference)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Submitted</td><td>${escapeHtml(submittedAt)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Entity</td><td>${escapeHtml(entityLabel)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Enquiry Type</td><td>${escapeHtml(payload.enquiryType)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Full Name</td><td>${escapeHtml(payload.fullName)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Company</td><td>${escapeHtml(payload.companyName || "\u2014")}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Email</td><td>${escapeHtml(payload.email)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Phone</td><td>${escapeHtml(`${payload.dialCode} ${payload.mobile}`)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Country</td><td>${escapeHtml(payload.country)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Subject</td><td>${escapeHtml(payload.subject)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;vertical-align:top;">Message</td><td style="white-space:pre-line;">${escapeHtml(payload.message)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Attachments</td><td>${escapeHtml(fileNames.length ? fileNames.join(", ") : "None")}</td></tr>
    </table>`
  );
  const text = [
    `Terra Axis Group \u2014 New Contact Enquiry`,
    `Reference: ${reference}`,
    `Submitted: ${submittedAt}`,
    `Entity: ${entityLabel}`,
    `Enquiry Type: ${payload.enquiryType}`,
    `Name: ${payload.fullName}`,
    `Company: ${payload.companyName || "-"}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.dialCode} ${payload.mobile}`,
    `Country: ${payload.country}`,
    `Subject: ${payload.subject}`,
    `Message:
${payload.message}`,
    `Attachments: ${fileNames.length ? fileNames.join(", ") : "None"}`
  ].join("\n");
  return { subject, html, text };
}
var REQUIREMENT_LABELS = {
  minerals: "Minerals & Commodity Trading",
  china: "Sourcing on Demand",
  technical: "Technical Services",
  other: "Other Business Requirements"
};
function formatValue(value) {
  if (value === void 0 || value === null) return "\u2014";
  const str = String(value).trim();
  return str ? str : "\u2014";
}
function renderRowsTable(rows) {
  const trs = rows.map(
    ([label, value]) => `<tr><td style="width:180px;padding:4px 8px 4px 0;font-weight:700;color:#004E54;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:4px 0;color:#172227;white-space:pre-line;">${escapeHtml(formatValue(value))}</td></tr>`
  ).join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:13px;">${trs}</table>`;
}
function renderSubSection(title, rows) {
  return `<div style="margin-top:12px;padding:12px;background:#FFFFFF;border:1px solid #E1E6E8;border-radius:6px;">
    <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#004E54;border-bottom:1px solid #EAF2F2;padding-bottom:6px;">${escapeHtml(title)}</p>
    ${renderRowsTable(rows)}
  </div>`;
}
function formatTextSection(title, rows) {
  const lines = rows.map(([label, value]) => `  ${label}: ${formatValue(value)}`);
  return `${title}
${lines.join("\n")}`;
}
function formatRequirementDetails(payload) {
  const htmlParts = [];
  const textParts = [];
  if (payload.minerals) {
    const { entity, lines, shipping } = payload.minerals;
    const entityName = ENTITY_LABELS[entity] || entity;
    htmlParts.push(renderSubSection("Supplying Entity", [["Preferred Entity", entityName]]));
    textParts.push(formatTextSection("Supplying Entity:", [["Preferred Entity", entityName]]));
    lines.forEach((line, idx) => {
      const productLabel = line.customProductName ? `${line.productName} (${line.customProductName})` : line.productName;
      const gradeLabel = line.gradeNotes ? `${line.grade} \u2014 ${line.gradeNotes}` : line.grade;
      const timelineLabel = line.deliveryDate ? `${line.deliveryTimeline} (${line.deliveryDate})` : line.deliveryTimeline;
      const rows = [
        ["Product", productLabel],
        ["Grade / Spec", gradeLabel],
        ["Quantity", `${line.quantity} ${line.unit}`],
        ["Packaging", line.packaging],
        ["Frequency", line.purchaseFrequency],
        ["Delivery Timeline", timelineLabel],
        ["Certificates", line.certificates]
      ];
      const heading = lines.length > 1 ? `Product Line ${idx + 1}` : "Product Details";
      htmlParts.push(renderSubSection(heading, rows));
      textParts.push(formatTextSection(`${heading}:`, rows));
    });
    const shippingRows = [
      ["Destination Country", shipping.destinationCountry],
      ["Destination City", shipping.destinationCity],
      ["Destination Port", shipping.destinationPort],
      ["Preferred Origin", shipping.preferredOrigin],
      ["Preferred Freight", shipping.preferredFreight],
      ["Preferred Incoterm", shipping.preferredIncoterm],
      ["Named Place", shipping.namedPlace]
    ];
    htmlParts.push(renderSubSection("Shipping & Logistics", shippingRows));
    textParts.push(formatTextSection("Shipping & Logistics:", shippingRows));
  }
  if (payload.china) {
    const { category, lines, delivery } = payload.china;
    htmlParts.push(renderSubSection("Sourcing Category", [["Category", category]]));
    textParts.push(formatTextSection("Sourcing Category:", [["Category", category]]));
    lines.forEach((line, idx) => {
      const budgetLabel = line.targetBudget ? `${line.targetBudget} ${line.currency || "USD"}`.trim() : "\u2014";
      const rows = [
        ["Product Name", line.productName],
        ["Quantity", `${line.quantity} ${line.unit}`],
        ["Preferred Brand", line.preferredBrand],
        ["Customisation", line.customisation],
        ["Sample Required", line.sampleRequired],
        ["Target Budget", budgetLabel],
        ["Reference URL", line.referenceUrl]
      ];
      const heading = lines.length > 1 ? `Product Line ${idx + 1}` : "Product Details";
      htmlParts.push(renderSubSection(heading, rows));
      textParts.push(formatTextSection(`${heading}:`, rows));
    });
    const deliveryRows = [
      ["Destination Country", delivery.destinationCountry],
      ["Destination City", delivery.destinationCity],
      ["Preferred Freight", delivery.preferredFreight],
      ["Required Date", delivery.requiredDate],
      ["Purchase Frequency", delivery.purchaseFrequency],
      ["Additional Requirements", delivery.additionalRequirements]
    ];
    htmlParts.push(renderSubSection("Delivery Details", deliveryRows));
    textParts.push(formatTextSection("Delivery Details:", deliveryRows));
  }
  if (payload.technical) {
    const { services, property, workType, scheduling } = payload.technical;
    services.forEach((svc, idx) => {
      const rows = [
        ["Service", svc.name],
        ["Scope Details", svc.scopeDetails]
      ];
      const heading = services.length > 1 ? `Requested Service ${idx + 1}` : "Requested Service";
      htmlParts.push(renderSubSection(heading, rows));
      textParts.push(formatTextSection(`${heading}:`, rows));
    });
    const propertyRows = [
      ["Property Type", property.propertyType],
      ["Emirate", property.emirate],
      ["Community / Area", property.community],
      ["Work Type", workType]
    ];
    htmlParts.push(renderSubSection("Property & Work Type", propertyRows));
    textParts.push(formatTextSection("Property & Work Type:", propertyRows));
    const schedulingRows = [
      ["Preferred Date", scheduling.preferredDate],
      ["Time Slot", scheduling.timeSlot],
      ["Site Visit Required", scheduling.siteVisit],
      ["Material Supply", scheduling.materialSupply],
      ["Urgency", scheduling.urgency]
    ];
    htmlParts.push(renderSubSection("Scheduling & Site Visit", schedulingRows));
    textParts.push(formatTextSection("Scheduling & Site Visit:", schedulingRows));
  }
  if (payload.other) {
    const { category, preferredEntity, subject, description, estimatedScale, location, expectedTimeline } = payload.other;
    const rows = [
      ["Category", category],
      ["Preferred Entity", ENTITY_LABELS[preferredEntity] || preferredEntity],
      ["Subject", subject],
      ["Description", description],
      ["Estimated Scale", estimatedScale],
      ["Location", location],
      ["Expected Timeline", expectedTimeline]
    ];
    htmlParts.push(renderSubSection("Requirement Summary", rows));
    textParts.push(formatTextSection("Requirement Summary:", rows));
  }
  return {
    html: htmlParts.join(""),
    text: textParts.join("\n\n")
  };
}
function buildInternalQuotationEmail(reference, payload, fileNames) {
  const submittedAt = getDubaiTimestampLabel();
  const entityKey = payload.requirementType === "technical" ? "technical-services" : payload.minerals?.entity || payload.other?.preferredEntity || "global-resources";
  const entityLabel = ENTITY_LABELS[entityKey] || entityKey;
  const requirementLabel = REQUIREMENT_LABELS[payload.requirementType] || payload.requirementType;
  const focusItem = payload.minerals?.lines[0]?.productName || payload.technical?.services[0]?.name || payload.china?.category || payload.other?.subject || payload.requirementType;
  const subject = `[Terra Axis Group] New RFQ | ${entityLabel} | ${focusItem} | ${reference}`;
  const formattedDetails = formatRequirementDetails(payload);
  const html = renderShell(
    `New Quotation Request \u2014 ${reference}`,
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;">
      <tr><td style="width:180px;font-weight:700;color:#004E54;">Reference</td><td>${escapeHtml(reference)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Submitted</td><td>${escapeHtml(submittedAt)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Entity</td><td>${escapeHtml(entityLabel)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Requirement Type</td><td>${escapeHtml(requirementLabel)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Customer Type</td><td>${escapeHtml(payload.customer.customerType)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Full Name</td><td>${escapeHtml(payload.customer.fullName)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Company</td><td>${escapeHtml(payload.customer.companyName || "\u2014")}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Email</td><td>${escapeHtml(payload.customer.email)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Phone</td><td>${escapeHtml(`${payload.customer.dialCode} ${payload.customer.mobile}`)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Location</td><td>${escapeHtml(`${payload.customer.city ? payload.customer.city + ", " : ""}${payload.customer.country}`)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Preferred Contact</td><td>${escapeHtml(payload.customer.preferredContactMethod)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Remarks</td><td>${escapeHtml(payload.customer.remarks || "\u2014")}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Attachments</td><td>${escapeHtml(fileNames.length ? fileNames.join(", ") : "None")}</td></tr>
    </table>
    <div style="margin-top:16px;padding:12px;background:#F6F8F7;border:1px solid #E1E6E8;border-radius:6px;">
      <p style="margin:0;font-weight:700;color:#004E54;">Submitted Requirement Details</p>
      ${formattedDetails.html}
    </div>`
  );
  const text = [
    `Terra Axis Group \u2014 New Quotation Request`,
    `Reference: ${reference}`,
    `Submitted: ${submittedAt}`,
    `Entity: ${entityLabel}`,
    `Requirement Type: ${requirementLabel}`,
    `Customer: ${payload.customer.fullName} (${payload.customer.customerType})`,
    `Company: ${payload.customer.companyName || "-"}`,
    `Email: ${payload.customer.email}`,
    `Phone: ${payload.customer.dialCode} ${payload.customer.mobile}`,
    `Preferred Contact: ${payload.customer.preferredContactMethod}`,
    `Remarks: ${payload.customer.remarks || "-"}`,
    `Attachments: ${fileNames.length ? fileNames.join(", ") : "None"}`,
    `
Submitted Requirement Details:
${formattedDetails.text}`
  ].join("\n");
  return { subject, html, text };
}
function buildAcknowledgementEmail(options) {
  const { reference, customerName, summary, isGulfMinerals } = options;
  const subject = `Thank You for Your Enquiry | Terra Axis Group | ${reference}`;
  const omanBlock = isGulfMinerals ? `
Oman Office: Gulf Minerals International Trading LLC, North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman
Email: info@gulfminerals.net` : "";
  const text = `Dear ${customerName},

Thank you for contacting Terra Axis Group. We have received your enquiry and our team will review the submitted requirements. Your enquiry reference number is ${reference}. Please retain this reference for future correspondence. We appreciate the opportunity to assist you.

Summary: ${summary}

Best regards,
Terra Axis Group
Dubai, United Arab Emirates
+971 58 642 5788
admin@terraaaxisgroup.com${omanBlock}`;
  const html = renderShell(
    `Enquiry Acknowledgement \u2014 ${reference}`,
    `<p style="margin:0 0 12px;">Dear ${escapeHtml(customerName)},</p>
     <p style="margin:0 0 12px;">Thank you for contacting Terra Axis Group. We have received your enquiry and our team will review the submitted requirements. Your enquiry reference number is <strong>${escapeHtml(reference)}</strong>. Please retain this reference for future correspondence. We appreciate the opportunity to assist you.</p>
     <p style="margin:0 0 16px;padding:12px;background:#F6F8F7;border:1px solid #E1E6E8;border-radius:6px;font-size:13px;"><strong>Summary:</strong> ${escapeHtml(summary)}</p>
     <p style="margin:0;">Best regards,<br/><strong>Terra Axis Group</strong><br/>Dubai, United Arab Emirates<br/>+971 58 642 5788<br/>admin@terraaaxisgroup.com</p>
     ${isGulfMinerals ? `<p style="margin:14px 0 0;padding-top:12px;border-top:1px solid #E1E6E8;font-size:13px;color:#33454A;"><strong>Gulf Minerals International Trading LLC</strong><br/>North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman<br/>info@gulfminerals.net</p>` : ""}`
  );
  return { subject, html, text };
}

// src/config/company.ts
var GENERATED_MEDIA = {
  heroTrading: "/src/assets/images/hero_trading_1797712824159.jpg",
  heroTechnical: "/src/assets/images/hero_technical_1797712824075.jpg",
  heroChina: "/src/assets/images/hero_china_1797712823671.jpg",
  heroLogistics: "/src/assets/images/hero_logistics_1797712824417.jpg",
  gulfMineralsPort: "/src/assets/images/entity_gulf_minerals_1797712825539.jpg",
  sulphurMacro: "/src/assets/images/mineral_sulphur_showcase_1797712826103.jpg",
  chromeOre: "/src/assets/images/mineral_chrome_ore_1797715136289.jpg",
  bitumen: "/src/assets/images/mineral_bitumen_1797715137405.jpg",
  urea: "/src/assets/images/mineral_urea_1797715137888.jpg",
  manganeseOre: "/src/assets/images/mineral_manganese_ore_1797715137403.jpg",
  ironOre: "/src/assets/images/mineral_iron_ore_1797715136221.jpg",
  logisticsRoad: "/src/assets/images/logistics_road_1797716717781.jpg",
  logisticsAir: "/src/assets/images/logistics_air_1797716719850.jpg",
  serviceMep: "/src/assets/images/service_mep_1797716719957.jpg",
  serviceInterior: "/src/assets/images/service_interior_1797716720255.jpg",
  serviceCleaning: "/src/assets/images/service_cleaning_1797716721421.jpg"
};
function buildGoogleMapsSearchUrl(address) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
var COMPANY = {
  name: "Terra Axis Group",
  shortName: "Terra Axis",
  tagline: "Global Mineral Trading, Procurement & Technical Services",
  headquarters: "Dubai, United Arab Emirates",
  corporateEmail: "admin@terraaaxisgroup.com",
  phoneDisplay: "+971 58 642 5788",
  phoneHref: "tel:+971586425788",
  whatsappBase: "https://wa.me/971586425788",
  omanEmail: "info@gulfminerals.net",
  marketsSummary: "UAE, Oman, China, South Africa \u2014 Supply coverage worldwide",
  offices: {
    uae: {
      id: "uae",
      label: "UAE Corporate Office",
      entityName: "Terra Axis Group",
      city: "Dubai",
      country: "United Arab Emirates",
      addressLines: [
        "Terra Axis Group",
        "C3-09, M-Floor, Residence 1072",
        "Al Muteena, Dubai",
        "United Arab Emirates"
      ],
      fullAddress: "Terra Axis Group, C3-09, M-Floor, Residence 1072, Al Muteena, Dubai, United Arab Emirates",
      email: "admin@terraaaxisgroup.com",
      phoneDisplay: "+971 58 642 5788",
      phoneHref: "tel:+971586425788",
      hasPhone: true,
      hasWhatsApp: true,
      mapsUrl: buildGoogleMapsSearchUrl(
        "Terra Axis Group, C3-09, M-Floor, Residence 1072, Al Muteena, Dubai, United Arab Emirates"
      )
    },
    oman: {
      id: "oman",
      label: "Oman Office",
      entityName: "Gulf Minerals International Trading LLC",
      shortName: "Gulf Minerals",
      city: "Sohar",
      country: "Sultanate of Oman",
      addressLines: [
        "Gulf Minerals International Trading LLC",
        "North Al Batinah Governorate",
        "P.O. Box 80, Postal Code 327",
        "Sohar, Sultanate of Oman"
      ],
      fullAddress: "Gulf Minerals International Trading LLC, North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman",
      email: "info@gulfminerals.net",
      hasPhone: false,
      hasWhatsApp: false,
      mapsUrl: buildGoogleMapsSearchUrl(
        "North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman"
      )
    }
  },
  // Populate only when real verified corporate social profile URLs exist.
  socialLinks: []
};
var SITE_METADATA = {
  defaultTitle: "Terra Axis Group | Global Mineral Trading, Procurement & Technical Services UAE",
  defaultDescription: "Terra Axis Group provides international mineral and commodity supply, sourcing on demand and professional technical services across the UAE and Oman.",
  shareImage: GENERATED_MEDIA.heroTrading
};

// src/data/products.ts
var PRODUCTS = [
  {
    id: "sulphur",
    slug: "sulphur",
    name: "Sulphur",
    category: "Industrial Commodities",
    categoryLabel: "Industrial Commodity",
    shortApplications: "Fertilisers, chemical processing",
    applications: [
      "Fertiliser manufacturing and agricultural inputs",
      "Industrial chemical processing",
      "Sulphuric acid production",
      "Commercial manufacturing requirements"
    ],
    overview: "Industrial sulphur supplied for fertiliser and chemical processing requirements. Grades, packaging preferences, origin, certificates and commercial availability are provided upon enquiry and remain subject to confirmation.",
    packagingPreferences: ["Bulk", "Jumbo Bags", "Standard Bags", "Containers"],
    iconName: "flame",
    imageSrc: GENERATED_MEDIA.sulphurMacro,
    imageAlt: "Granular industrial sulphur pellets prepared for commodity trade",
    imageSlot: "images/products/sulphur",
    accentTone: "bg-[#FBF6E3] text-[#7D5808]"
  },
  {
    id: "chrome-ore",
    slug: "chrome-ore",
    name: "Chrome Ore",
    category: "Minerals",
    categoryLabel: "Mineral",
    shortApplications: "Ferrochrome, stainless steel",
    applications: [
      "Ferrochrome smelting and alloying",
      "Stainless steel production",
      "Metallurgical processing",
      "Industrial refractory applications"
    ],
    overview: "Chrome ore requirements coordinated for ferrochrome, stainless steel and metallurgical buyers. Exact sizing, specifications, packaging options, origin and delivery terms are confirmed upon quotation.",
    packagingPreferences: ["Bulk", "Jumbo Bags", "Containers"],
    iconName: "mountain",
    imageSrc: GENERATED_MEDIA.chromeOre,
    imageAlt: "Raw industrial chrome ore mineral supply",
    imageSlot: "images/products/chrome-ore",
    accentTone: "bg-[#EAF2F2] text-[#004E54]"
  },
  {
    id: "bitumen",
    slug: "bitumen",
    name: "Bitumen",
    category: "Petroleum Products",
    categoryLabel: "Petroleum Product",
    shortApplications: "Roads, waterproofing, infrastructure",
    applications: [
      "Road paving and highway infrastructure",
      "Commercial waterproofing systems",
      "Roofing and construction works",
      "Industrial civil engineering projects"
    ],
    overview: "Petroleum bitumen coordinated for infrastructure, road construction and waterproofing applications. Applicable grades, drum or bulk packaging preferences, certificates and scheduling are subject to commercial confirmation.",
    packagingPreferences: ["Bulk", "Drums", "Containers"],
    iconName: "droplet",
    imageSrc: GENERATED_MEDIA.bitumen,
    imageAlt: "Industrial petroleum bitumen for roads and waterproofing infrastructure",
    imageSlot: "images/products/bitumen",
    accentTone: "bg-[#ECEFF0] text-[#28363D]"
  },
  {
    id: "urea",
    slug: "urea",
    name: "Urea",
    category: "Fertilisers",
    categoryLabel: "Fertiliser and Chemical",
    shortApplications: "Agriculture, industrial uses",
    applications: [
      "Agricultural fertiliser programmes",
      "Industrial chemical manufacturing",
      "Commercial blending and distribution",
      "Resin and technical applications"
    ],
    overview: "Urea commodity supply enquiries handled for agricultural and industrial buyers. Specific formulations, bagging or bulk preferences, documentation requirements and shipment timelines are reviewed upon enquiry.",
    packagingPreferences: ["Bulk", "Jumbo Bags", "Standard Bags", "Containers"],
    iconName: "sprout",
    imageSrc: GENERATED_MEDIA.urea,
    imageAlt: "Industrial and agricultural urea fertiliser supply",
    imageSlot: "images/products/urea",
    accentTone: "bg-[#EAF3EE] text-[#174D3A]"
  },
  {
    id: "manganese-ore",
    slug: "manganese-ore",
    name: "Manganese Ore",
    category: "Minerals",
    categoryLabel: "Mineral",
    shortApplications: "Steel, metallurgical processing",
    applications: [
      "Steelmaking and alloy production",
      "Ferromanganese metallurgical processing",
      "Industrial mineral manufacturing",
      "Bulk commodity procurement programmes"
    ],
    overview: "Manganese ore coordinated for steel and metallurgical buyers seeking structured commercial supply. All sizing, grade preferences, origin details, certificates and delivery terms are available upon enquiry.",
    packagingPreferences: ["Bulk", "Jumbo Bags", "Containers"],
    iconName: "layers",
    imageSrc: GENERATED_MEDIA.manganeseOre,
    imageAlt: "Manganese ore mineral commodity for steel and metallurgical use",
    imageSlot: "images/products/manganese-ore",
    accentTone: "bg-[#EEF1F4] text-[#263C4D]"
  },
  {
    id: "iron-ore",
    slug: "iron-ore",
    name: "Iron Ore",
    category: "Minerals",
    categoryLabel: "Mineral",
    shortApplications: "Iron and steel production",
    applications: [
      "Primary iron and steel production",
      "Industrial smelting operations",
      "Foundry and heavy industry supply",
      "International bulk cargo procurement"
    ],
    overview: "Iron ore supply coordination tailored to iron, steel and industrial buyers. Form, specification sheets, shipment quantities, packaging and Incoterms are reviewed and confirmed against each requirement.",
    packagingPreferences: ["Bulk", "Jumbo Bags", "Containers"],
    iconName: "hexagon",
    imageSrc: GENERATED_MEDIA.ironOre,
    imageAlt: "Iron ore bulk mineral supply for steel production",
    imageSlot: "images/products/iron-ore",
    accentTone: "bg-[#F4ECEA] text-[#5B362A]"
  }
];
var PRODUCT_BY_SLUG = Object.fromEntries(
  PRODUCTS.map((p) => [p.slug, p])
);
var CORE_COMMODITIES = PRODUCTS.filter((p) => !p.isCustom);

// src/data/services.ts
var SERVICE_CATEGORY_MEDIA = {
  mep: GENERATED_MEDIA.serviceMep,
  "interior-finishing": GENERATED_MEDIA.serviceInterior,
  "cleaning-maintenance": GENERATED_MEDIA.serviceCleaning
};
var TECHNICAL_SERVICES = [
  // MEP
  {
    slug: "plumbing-and-sanitary-installation",
    name: "Plumbing and Sanitary Installation",
    shortName: "Plumbing & Sanitary",
    category: "mep",
    categoryName: "Mechanical, Electrical and Plumbing",
    iconName: "droplets",
    shortDescription: "Installation, replacement and repair of plumbing lines, fixtures and sanitary fittings.",
    overview: "Structured plumbing and sanitary installation, repair and fixture replacement across apartments, villas, offices, commercial buildings and industrial premises in the UAE.",
    useCases: [
      "Bathroom and kitchen sanitary fixture installations",
      "Pipework repairs, replacements and leak investigation",
      "Commercial washroom fit-out and maintenance",
      "Water line upgrades during renovation works"
    ],
    imageSlot: "images/services/plumbing-and-sanitary-installation",
    rfqQuestionGroup: "plumbing"
  },
  {
    slug: "air-conditioning-installation-and-maintenance",
    name: "Air Conditioning Installation and Maintenance",
    shortName: "Air Conditioning & HVAC",
    category: "mep",
    categoryName: "Mechanical, Electrical and Plumbing",
    iconName: "wind",
    shortDescription: "Split, ducted and central AC installation, servicing and preventive maintenance.",
    overview: "Air conditioning installation, troubleshooting and scheduled maintenance designed for reliable cooling performance across residential, retail, office and warehouse environments.",
    useCases: [
      "New AC unit installation and commissioning",
      "Scheduled preventive HVAC servicing",
      "Fault diagnosis and component replacement",
      "Tenant fit-out cooling adjustments"
    ],
    imageSlot: "images/services/air-conditioning-installation-and-maintenance",
    rfqQuestionGroup: "ac"
  },
  {
    slug: "ventilation-and-air-filtration",
    name: "Ventilation and Air Filtration Installation and Maintenance",
    shortName: "Ventilation & Air Filtration",
    category: "mep",
    categoryName: "Mechanical, Electrical and Plumbing",
    iconName: "fan",
    shortDescription: "Airflow systems, exhaust installations, ducting and filtration maintenance.",
    overview: "Supply, installation and maintenance support for ventilation, exhaust and air filtration systems across commercial, hospitality, kitchen and industrial facilities.",
    useCases: [
      "Exhaust fan and fresh-air system installations",
      "Filter replacement and routine servicing",
      "Indoor airflow improvements for offices and retail",
      "Commercial kitchen and warehouse ventilation support"
    ],
    imageSlot: "images/services/ventilation-and-air-filtration",
    rfqQuestionGroup: "ventilation"
  },
  {
    slug: "electrical-fittings-and-fixtures-repair",
    name: "Electrical Fittings and Fixtures Repair",
    shortName: "Electrical Fittings Repair",
    category: "mep",
    categoryName: "Mechanical, Electrical and Plumbing",
    iconName: "lightbulb",
    shortDescription: "Safe repair and replacement of switches, sockets, lighting and interior fixtures.",
    overview: "Practical troubleshooting, repair and replacement of electrical fittings, luminaires, sockets, switches and ancillary fixtures for residential and commercial spaces.",
    useCases: [
      "Lighting fixture upgrades and replacements",
      "Socket, switch and accessory repairs",
      "Office and retail illumination maintenance",
      "Post-inspection rectification works"
    ],
    imageSlot: "images/services/electrical-fittings-and-fixtures-repair",
    rfqQuestionGroup: "electrical"
  },
  {
    slug: "electrical-maintenance",
    name: "Electrical Maintenance",
    shortName: "Electrical Maintenance",
    category: "mep",
    categoryName: "Mechanical, Electrical and Plumbing",
    iconName: "zap",
    shortDescription: "Preventive checks, fault diagnosis and ongoing electrical maintenance support.",
    overview: "Routine and corrective electrical maintenance supporting dependable power distribution, panel inspections and safe operations across UAE properties.",
    useCases: [
      "Scheduled preventive electrical inspections",
      "Power tripping and circuit fault resolution",
      "Annual maintenance enquiry scopes",
      "Commercial property upkeep and support"
    ],
    imageSlot: "images/services/electrical-maintenance",
    rfqQuestionGroup: "electrical"
  },
  {
    slug: "electromechanical-equipment-installation-and-maintenance",
    name: "Electromechanical Equipment Installation and Maintenance",
    shortName: "Electromechanical Services",
    category: "mep",
    categoryName: "Mechanical, Electrical and Plumbing",
    iconName: "cog",
    shortDescription: "Installation, alignment and upkeep of building electromechanical systems.",
    overview: "Installation and maintenance of pumps, motors, control panels and general electromechanical building equipment for commercial and industrial clients.",
    useCases: [
      "Booster pump and motor installation",
      "Routine electromechanical equipment servicing",
      "Replacement of worn mechanical assemblies",
      "Facility handover inspection and rectification"
    ],
    imageSlot: "images/services/electromechanical-equipment-installation-and-maintenance",
    rfqQuestionGroup: "electromechanical"
  },
  {
    slug: "general-system-installation-and-maintenance",
    name: "General System Installation and Maintenance",
    shortName: "System Installation & Maintenance",
    category: "mep",
    categoryName: "Mechanical, Electrical and Plumbing",
    iconName: "wrench",
    shortDescription: "Coordinated installation and technical upkeep for building support systems.",
    overview: "Versatile technical execution for building utility and ancillary systems that require coordinated mechanical, electrical and general maintenance capability.",
    useCases: [
      "Multi-trade site installation scopes",
      "Corrective building system repairs",
      "Scheduled property maintenance visits",
      "Commercial space readiness and handover"
    ],
    imageSlot: "images/services/general-system-installation-and-maintenance",
    rfqQuestionGroup: "general-system"
  },
  // Interior and Finishing
  {
    slug: "wallpaper-fixing",
    name: "Wallpaper Fixing",
    shortName: "Wallpaper Fixing",
    category: "interior-finishing",
    categoryName: "Interior and Finishing",
    iconName: "scrollText",
    shortDescription: "Precision surface preparation, alignment and neat wallpaper installation.",
    overview: "Clean surface preparation and neat wallpaper fixing for feature walls, residences, offices, hotels and retail interiors.",
    useCases: [
      "Residential living room and bedroom feature walls",
      "Executive office and reception finishes",
      "Hospitality corridor and suite upgrades",
      "Removal and replacement of worn wall coverings"
    ],
    imageSlot: "images/services/wallpaper-fixing",
    rfqQuestionGroup: "wallpaper"
  },
  {
    slug: "false-ceiling",
    name: "False Ceiling",
    shortName: "False Ceiling",
    category: "interior-finishing",
    categoryName: "Interior and Finishing",
    iconName: "panelTop",
    shortDescription: "Gypsum, grid and decorative suspended ceiling installation and modification.",
    overview: "Installation, modification and repair of suspended false ceilings coordinated cleanly with lighting, AC diffusers and interior finishes.",
    useCases: [
      "Gypsum board decorative ceilings for villas and offices",
      "Modular acoustic grid ceilings for commercial floors",
      "Access hatch installation and ceiling repairs",
      "Fit-out remodelling and lighting integration"
    ],
    imageSlot: "images/services/false-ceiling",
    rfqQuestionGroup: "false-ceiling"
  },
  {
    slug: "lightweight-partitions",
    name: "Lightweight Partitions",
    shortName: "Lightweight Partitions",
    category: "interior-finishing",
    categoryName: "Interior and Finishing",
    iconName: "columns3",
    shortDescription: "Gypsum and modular internal walls for efficient space planning and fit-outs.",
    overview: "Non-load-bearing lightweight partitions for dividing offices, retail units, residences and commercial spaces with tidy joints ready for finishing.",
    useCases: [
      "Meeting room and office cabin partitioning",
      "Retail back-of-house separations",
      "Apartment layout reconfiguration",
      "Temporary and permanent interior divisions"
    ],
    imageSlot: "images/services/lightweight-partitions",
    rfqQuestionGroup: "partitions"
  },
  {
    slug: "floor-and-tiling",
    name: "Floor and Tiling",
    shortName: "Floor & Tiling",
    category: "interior-finishing",
    categoryName: "Interior and Finishing",
    iconName: "grid3x3",
    shortDescription: "Ceramic, porcelain, stone and floor tiling with level preparation and grouting.",
    overview: "Floor and wall tiling works including substrate levelling, layout alignment, cutting, grouting and replacement across indoor and outdoor spaces.",
    useCases: [
      "Porcelain and ceramic residential flooring",
      "Bathroom, kitchen and pantry wall tiling",
      "Commercial lobby and retail floor upgrades",
      "Damaged tile replacement and regrouting"
    ],
    imageSlot: "images/services/floor-and-tiling",
    rfqQuestionGroup: "flooring"
  },
  {
    slug: "plastering",
    name: "Plastering",
    shortName: "Plastering Works",
    category: "interior-finishing",
    categoryName: "Interior and Finishing",
    iconName: "paintRoller",
    shortDescription: "Smooth internal wall plastering, patching and surface preparation works.",
    overview: "New plastering, skim coating, crack repair and making-good works delivering smooth, level walls ready for painting, tiling or wallpaper.",
    useCases: [
      "New masonry wall plastering",
      "Patch repairs following MEP chasing works",
      "Surface levelling prior to decorative finishes",
      "Renovation and refurbishment wall restoration"
    ],
    imageSlot: "images/services/plastering",
    rfqQuestionGroup: "plastering"
  },
  {
    slug: "carpentry",
    name: "Carpentry",
    shortName: "Carpentry Works",
    category: "interior-finishing",
    categoryName: "Interior and Finishing",
    iconName: "hammer",
    shortDescription: "Doors, cabinetry, shelving, trims and custom interior woodwork.",
    overview: "General and finishing carpentry covering doors, frames, shelving, skirting, cabinetry adjustments and bespoke woodwork for interiors.",
    useCases: [
      "Door, frame and hardware installation",
      "Custom shelving and storage cabinetry",
      "Skirting, architraves and interior trims",
      "Commercial counter and joinery repairs"
    ],
    imageSlot: "images/services/carpentry",
    rfqQuestionGroup: "carpentry"
  },
  {
    slug: "wood-flooring",
    name: "Wood Flooring",
    shortName: "Wood Flooring",
    category: "interior-finishing",
    categoryName: "Interior and Finishing",
    iconName: "layers",
    shortDescription: "Laminate, engineered timber and parquet floor installation and repair.",
    overview: "Supply coordination and installation of laminate, engineered wood and parquet flooring with clean edge transitions and skirting finishes.",
    useCases: [
      "Apartment and villa bedroom wood flooring",
      "Executive office and showroom upgrades",
      "Replacement of damaged timber planks",
      "Underlayment preparation and trim finishing"
    ],
    imageSlot: "images/services/wood-flooring",
    rfqQuestionGroup: "flooring"
  },
  {
    slug: "engraving-and-ornamentation",
    name: "Engraving and Ornamentation",
    shortName: "Engraving & Ornamentation",
    category: "interior-finishing",
    categoryName: "Interior and Finishing",
    iconName: "penTool",
    shortDescription: "Decorative architectural trims, motifs and fine surface ornamentation.",
    overview: "Decorative engraving and architectural ornamentation crafted for bespoke commercial interiors, hospitality spaces and residential finishing details.",
    useCases: [
      "Decorative wall panels and cornice details",
      "Custom architectural engraving motifs",
      "Hospitality and reception focal accents",
      "Interior restoration ornamentation"
    ],
    imageSlot: "images/services/engraving-and-ornamentation",
    rfqQuestionGroup: "engraving"
  },
  // Cleaning and Maintenance
  {
    slug: "building-cleaning-services",
    name: "Building Cleaning Services",
    shortName: "Building Cleaning",
    category: "cleaning-maintenance",
    categoryName: "Cleaning and Maintenance",
    iconName: "sparkles",
    shortDescription: "Thorough interior, exterior and post-handover building cleaning services.",
    overview: "Practical cleaning services for residential towers, villas, offices, retail spaces, warehouses and newly finished properties seeking structured upkeep.",
    useCases: [
      "Post-construction and fit-out deep cleaning",
      "Routine commercial office and lobby cleaning",
      "Pre-handover apartment and villa cleaning",
      "Scheduled industrial and warehouse upkeep"
    ],
    imageSlot: "images/services/building-cleaning-services",
    rfqQuestionGroup: "cleaning"
  }
];
var SERVICE_BY_SLUG = Object.fromEntries(
  TECHNICAL_SERVICES.map((s) => [s.slug, s])
);

// server.ts
var isProd = process.env.NODE_ENV === "production";
var PORT = Number(process.env.PORT || (isProd ? 8080 : 3e3));
var MAX_UPLOAD_SIZE_MB = Number(process.env.MAX_UPLOAD_SIZE_MB || 10);
var MAX_FILE_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024;
var MIN_FORM_TIME_MS = 1200;
var app = express();
app.set("trust proxy", 1);
app.use(
  helmet({
    contentSecurityPolicy: isProd ? {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "blob:"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        connectSrc: ["'self'"]
      }
    } : false,
    crossOriginEmbedderPolicy: false
  })
);
var allowedOrigins = new Set(
  [
    ...(process.env.ALLOWED_ORIGINS || "").split(","),
    process.env.APP_URL || "",
    process.env.SITE_URL || "",
    process.env.FRONTEND_URL || ""
  ].map((o) => o.trim().replace(/\/$/, "")).filter(Boolean)
);
app.use(
  "/api",
  cors((req, cb) => {
    const originHeader = req.headers["origin"];
    const origin = (Array.isArray(originHeader) ? originHeader[0] : originHeader || "").replace(/\/$/, "");
    const fwdHost = req.headers["x-forwarded-host"];
    const host = req.headers["host"];
    const rawHost = Array.isArray(fwdHost) ? fwdHost[0] : fwdHost || (Array.isArray(host) ? host[0] : host || "");
    const requestHost = rawHost.split(",")[0].trim();
    let isSameOrigin = false;
    if (origin && requestHost) {
      try {
        isSameOrigin = new URL(origin).host === requestHost;
      } catch {
        isSameOrigin = false;
      }
    }
    const allowed = !isProd || !origin || isSameOrigin || allowedOrigins.size === 0 || allowedOrigins.has(origin);
    cb(null, { origin: allowed });
  })
);
var limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 9e5),
  max: Number(process.env.RATE_LIMIT_MAX || 20),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    code: "RATE_LIMITED",
    message: "Too many submissions from this IP. Please try again later."
  }
});
var upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_BYTES,
    files: MAX_FILES
  }
});
var idempotencyStore = /* @__PURE__ */ new Map();
function pruneIdempotencyStore() {
  const cutoff = Date.now() - 1e3 * 60 * 60;
  for (const [key, val] of idempotencyStore.entries()) {
    if (val.createdAt < cutoff) idempotencyStore.delete(key);
  }
}
function logStructured(event) {
  console.log(JSON.stringify({ ts: (/* @__PURE__ */ new Date()).toISOString(), ...event }));
}
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, status: "alive" });
});
app.use("/assets/aistudio", (req, res, next) => {
  if (req.path.includes("Paste_")) {
    return res.status(404).send("Not found");
  }
  next();
});
app.get("/api/ready", (_req, res) => {
  const emailStatus = isEmailConfigured();
  res.status(emailStatus.configured ? 200 : 503).json({
    ok: emailStatus.configured,
    emailProvider: emailStatus.provider,
    configured: emailStatus.configured,
    reason: emailStatus.configured ? void 0 : emailStatus.reason
  });
});
function handleMultipartSubmission(kind) {
  return [
    limiter,
    (req, res, next) => {
      upload.array("files", MAX_FILES)(req, res, (err) => {
        if (err) {
          return res.status(400).json({
            ok: false,
            code: "UPLOAD_ERROR",
            message: err.code === "LIMIT_FILE_SIZE" ? `One or more files exceed the ${MAX_UPLOAD_SIZE_MB} MB limit.` : "File upload rejected. Please verify file count and sizes."
          });
        }
        next();
      });
    },
    async (req, res) => {
      const start = Date.now();
      pruneIdempotencyStore();
      const idemKey = String(req.header("Idempotency-Key") || "").trim();
      if (idemKey && idempotencyStore.has(idemKey)) {
        const cached = idempotencyStore.get(idemKey);
        logStructured({
          route: req.path,
          reference: String(cached.body.reference || ""),
          status: cached.status,
          durationMs: Date.now() - start,
          note: "idempotent-replay"
        });
        return res.status(cached.status).json(cached.body);
      }
      let rawPayload;
      try {
        rawPayload = JSON.parse(String(req.body?.payload || "{}"));
      } catch {
        return res.status(400).json({
          ok: false,
          code: "INVALID_JSON",
          message: "Invalid request payload format."
        });
      }
      const parsed = kind === "contact" ? contactPayloadSchema.safeParse(rawPayload) : quotationPayloadSchema.safeParse(rawPayload);
      if (!parsed.success) {
        const fieldErrors = {};
        for (const issue of parsed.error.issues) {
          fieldErrors[issue.path.join(".")] = issue.message;
        }
        return res.status(400).json({
          ok: false,
          code: "VALIDATION_FAILED",
          message: "Please review your form entries and try again.",
          fieldErrors
        });
      }
      const formAgeMs = Date.now() - parsed.data.formStartedAt;
      if (parsed.data.website !== "" || formAgeMs < MIN_FORM_TIME_MS) {
        return res.status(400).json({
          ok: false,
          code: "SUBMISSION_REJECTED",
          message: "Submission could not be accepted. Please wait a moment and retry."
        });
      }
      const files = req.files || [];
      let totalSize = 0;
      const safeAttachments = [];
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        totalSize += file.size;
        if (totalSize > MAX_TOTAL_BYTES) {
          return res.status(400).json({
            ok: false,
            code: "TOTAL_SIZE_EXCEEDED",
            message: "Total upload size exceeds 25 MB."
          });
        }
        const check = validateServerUploadedFile(file, MAX_FILE_BYTES);
        if (!check.ok) {
          return res.status(400).json({
            ok: false,
            code: "INVALID_FILE",
            message: check.error || "Unsupported or unsafe file uploaded."
          });
        }
        safeAttachments.push({
          filename: sanitizeAttachmentFilename(file.originalname, i),
          content: file.buffer,
          contentType: file.mimetype
        });
      }
      const emailConfig = isEmailConfigured();
      if (!emailConfig.configured) {
        logStructured({
          route: req.path,
          status: 503,
          durationMs: Date.now() - start,
          note: "email-not-configured"
        });
        return res.status(503).json({
          ok: false,
          code: "EMAIL_NOT_CONFIGURED",
          message: "Enquiry email delivery is pending server configuration. Your details have been kept \u2014 please contact us directly by email or WhatsApp."
        });
      }
      const reference = generateReference(kind === "quotation" ? "RFQ" : "ENQ");
      const recipient = process.env.ENQUIRY_RECIPIENT;
      const fileNames = safeAttachments.map((a) => a.filename);
      let internalEmail;
      let ackEmail;
      if (kind === "contact") {
        const data = parsed.data;
        const internal = buildInternalContactEmail(reference, data, fileNames);
        const ack = buildAcknowledgementEmail({
          reference,
          customerName: data.fullName,
          summary: `${data.enquiryType} \u2014 ${data.subject}`,
          isGulfMinerals: data.businessEntity === "gulf-minerals"
        });
        internalEmail = {
          to: recipient,
          replyTo: data.email,
          subject: internal.subject,
          html: internal.html,
          text: internal.text,
          attachments: safeAttachments
        };
        ackEmail = {
          to: data.email,
          replyTo: recipient,
          subject: ack.subject,
          html: ack.html,
          text: ack.text
        };
      } else {
        const data = parsed.data;
        const internal = buildInternalQuotationEmail(reference, data, fileNames);
        const ack = buildAcknowledgementEmail({
          reference,
          customerName: data.customer.fullName,
          summary: `Quotation request (${data.requirementType})`,
          isGulfMinerals: data.minerals?.entity === "gulf-minerals"
        });
        internalEmail = {
          to: recipient,
          replyTo: data.customer.email,
          subject: internal.subject,
          html: internal.html,
          text: internal.text,
          attachments: safeAttachments
        };
        ackEmail = {
          to: data.customer.email,
          replyTo: recipient,
          subject: ack.subject,
          html: ack.html,
          text: ack.text
        };
      }
      const delivery = await sendSubmissionEmails(internalEmail, ackEmail);
      if (!delivery.internalSent) {
        logStructured({
          route: req.path,
          reference,
          status: 502,
          durationMs: Date.now() - start,
          note: `internal-email-failed: ${delivery.internalError || "unknown"}`
        });
        return res.status(502).json({
          ok: false,
          code: "EMAIL_DELIVERY_FAILED",
          message: "We could not deliver your request at this time. Your entered details have been kept \u2014 please retry."
        });
      }
      const ackSent = delivery.ackSent;
      const body = { ok: true, reference, ackSent };
      if (idemKey) {
        idempotencyStore.set(idemKey, { createdAt: Date.now(), status: 200, body });
      }
      logStructured({
        route: req.path,
        reference,
        status: 200,
        durationMs: Date.now() - start,
        note: ackSent ? "ok" : `ack-failed: ${delivery.ackError || "unknown"}`
      });
      return res.status(200).json(body);
    }
  ];
}
app.post("/api/contact", ...handleMultipartSubmission("contact"));
app.post("/api/quotation", ...handleMultipartSubmission("quotation"));
app.get("/robots.txt", (req, res) => {
  const siteUrl = (process.env.SITE_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
  res.type("text/plain").send(`User-agent: *
Allow: /
Sitemap: ${siteUrl}/sitemap.xml
`);
});
app.get("/gulf-minerals", (_req, res) => {
  res.redirect(301, "https://gulfminerals.net");
});
app.get("/sitemap.xml", (req, res) => {
  const siteUrl = (process.env.SITE_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
  const staticRoutes = [
    "/",
    "/about-us",
    "/businesses",
    "/global-resources",
    "/technical-services",
    "/china-sourcing",
    "/contact-us",
    "/privacy-policy",
    "/terms-and-conditions"
  ];
  const dynamicRoutes = [
    ...PRODUCTS.map((p) => `/products/${p.slug}`),
    ...TECHNICAL_SERVICES.map((s) => `/technical-services/${s.slug}`)
  ];
  const urls = [...staticRoutes, ...dynamicRoutes].map((u) => `  <url><loc>${siteUrl}${u}</loc></url>`).join("\n");
  res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`);
});
var ROUTE_META = {
  "/": {
    title: "Terra Axis Group | Global Mineral Trading, Procurement & Technical Services UAE",
    description: "Terra Axis Group provides international mineral and commodity supply, sourcing on demand and professional technical services across the UAE and Oman."
  },
  "/about-us": {
    title: "About Us | Terra Axis Group",
    description: "Learn about Terra Axis Group, a UAE-based business group operating across commodity trading, mineral supply, sourcing on demand and technical services."
  },
  "/businesses": {
    title: "Our Businesses | Terra Axis Group",
    description: "Compare Terra Axis Global Resources (UAE), Gulf Minerals International Trading LLC (Oman) and Terra Axis Technical Services (UAE)."
  },
  "/global-resources": {
    title: "Terra Axis Global Resources | Mineral Trading & Procurement UAE",
    description: "International mineral trading and sourcing on demand from Dubai, UAE."
  },
  "/technical-services": {
    title: "Terra Axis Technical Services | MEP, HVAC & Interior Finishing Dubai UAE",
    description: "MEP installation, HVAC maintenance, interior finishing and building cleaning across the UAE."
  },
  "/china-sourcing": {
    title: "Sourcing on Demand | Terra Axis Global Resources",
    description: "Requirement-based sourcing on demand coordinated from Dubai, UAE."
  },
  "/contact-us": {
    title: "Contact Us | Terra Axis Group",
    description: "Connect with Terra Axis Group in Dubai (UAE) and Gulf Minerals International Trading LLC in Sohar (Oman)."
  },
  "/privacy-policy": {
    title: "Privacy Policy | Terra Axis Group",
    description: "Draft Privacy Policy explaining how Terra Axis Group handles enquiry information."
  },
  "/terms-and-conditions": {
    title: "Terms and Conditions | Terra Axis Group",
    description: "Draft website terms and conditions for the Terra Axis Group website."
  }
};
function resolveRouteMeta(routePath) {
  if (ROUTE_META[routePath]) return ROUTE_META[routePath];
  if (routePath.startsWith("/products/")) {
    const slug = routePath.slice("/products/".length).split("/")[0];
    const product = PRODUCTS.find((p) => p.slug === slug);
    if (product) {
      return {
        title: `${product.name} Supply & Trading | Terra Axis Group`,
        description: product.overview
      };
    }
  }
  if (routePath.startsWith("/technical-services/")) {
    const slug = routePath.slice("/technical-services/".length).split("/")[0];
    const service = TECHNICAL_SERVICES.find((s) => s.slug === slug);
    if (service) {
      return {
        title: `${service.name} | Terra Axis Technical Services UAE`,
        description: service.overview
      };
    }
  }
  return ROUTE_META["/"];
}
function injectMeta(html, routePath, origin) {
  const meta = resolveRouteMeta(routePath);
  const canonical = `${origin}${routePath}`;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return html.replace(/<title>.*?<\/title>/i, `<title>${esc(meta.title)}</title>`).replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${esc(meta.description)}" />`
  ).replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${esc(meta.title)}" />`
  ).replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${esc(meta.description)}" />`
  ).replace("</head>", `  <link rel="canonical" href="${esc(canonical)}" />
  </head>`);
}
async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path2.resolve(process.cwd(), "dist");
    app.use(express.static(distDir, { index: false }));
    app.get("*", (req, res) => {
      const indexPath = path2.join(distDir, "index.html");
      if (!fs.existsSync(indexPath)) {
        return res.status(404).send("Build output not found.");
      }
      const raw = fs.readFileSync(indexPath, "utf8");
      const origin = (process.env.SITE_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
      res.type("html").send(injectMeta(raw, req.path, origin));
    });
  }
  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Terra Axis Group server listening on port ${PORT}`);
  });
  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}
startServer();

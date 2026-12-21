import { escapeHtml, getDubaiTimestampLabel } from '../utils/reference.js';
import { ContactPayload, QuotationPayload } from '../validations/enquiry.js';

const ENTITY_LABELS: Record<string, string> = {
  'global-resources': 'Terra Axis Global Resources (UAE)',
  'gulf-minerals': 'Gulf Minerals International Trading LLC (Oman)',
  'technical-services': 'Terra Axis Technical Services (UAE)',
  recommend: 'Recommend the Appropriate Entity',
  group: 'Terra Axis Group',
};

function renderShell(title: string, bodyRowsHtml: string): string {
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
              Terra Axis Group · Dubai, United Arab Emirates · +971 58 642 5788 · victory@terraaaxisgroup.com
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildInternalContactEmail(
  reference: string,
  payload: ContactPayload,
  fileNames: string[]
) {
  const entityLabel = ENTITY_LABELS[payload.businessEntity] || payload.businessEntity;
  const submittedAt = getDubaiTimestampLabel();
  const subject = `[Terra Axis Group] New Enquiry | ${payload.enquiryType} | ${reference}`;

  const html = renderShell(
    `New Contact Enquiry — ${reference}`,
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;">
      <tr><td style="width:180px;font-weight:700;color:#004E54;">Reference</td><td>${escapeHtml(reference)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Submitted</td><td>${escapeHtml(submittedAt)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Entity</td><td>${escapeHtml(entityLabel)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Enquiry Type</td><td>${escapeHtml(payload.enquiryType)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Full Name</td><td>${escapeHtml(payload.fullName)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Company</td><td>${escapeHtml(payload.companyName || '—')}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Email</td><td>${escapeHtml(payload.email)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Phone</td><td>${escapeHtml(`${payload.dialCode} ${payload.mobile}`)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Country</td><td>${escapeHtml(payload.country)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Subject</td><td>${escapeHtml(payload.subject)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;vertical-align:top;">Message</td><td style="white-space:pre-line;">${escapeHtml(payload.message)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Attachments</td><td>${escapeHtml(fileNames.length ? fileNames.join(', ') : 'None')}</td></tr>
    </table>`
  );

  const text = [
    `Terra Axis Group — New Contact Enquiry`,
    `Reference: ${reference}`,
    `Submitted: ${submittedAt}`,
    `Entity: ${entityLabel}`,
    `Enquiry Type: ${payload.enquiryType}`,
    `Name: ${payload.fullName}`,
    `Company: ${payload.companyName || '-'}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.dialCode} ${payload.mobile}`,
    `Country: ${payload.country}`,
    `Subject: ${payload.subject}`,
    `Message:\n${payload.message}`,
    `Attachments: ${fileNames.length ? fileNames.join(', ') : 'None'}`,
  ].join('\n');

  return { subject, html, text };
}

export function buildInternalQuotationEmail(
  reference: string,
  payload: QuotationPayload,
  fileNames: string[]
) {
  const submittedAt = getDubaiTimestampLabel();
  const entityKey =
    payload.requirementType === 'technical'
      ? 'technical-services'
      : payload.minerals?.entity || payload.other?.preferredEntity || 'global-resources';
  const entityLabel = ENTITY_LABELS[entityKey] || entityKey;

  const focusItem =
    payload.minerals?.lines[0]?.productName ||
    payload.technical?.services[0]?.name ||
    payload.china?.category ||
    payload.other?.subject ||
    payload.requirementType;

  const subject = `[Terra Axis Group] New RFQ | ${entityLabel} | ${focusItem} | ${reference}`;

  const detailsBlock = JSON.stringify(
    {
      minerals: payload.minerals,
      china: payload.china,
      technical: payload.technical,
      other: payload.other,
    },
    null,
    2
  );

  const html = renderShell(
    `New Quotation Request — ${reference}`,
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;">
      <tr><td style="width:180px;font-weight:700;color:#004E54;">Reference</td><td>${escapeHtml(reference)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Submitted</td><td>${escapeHtml(submittedAt)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Entity</td><td>${escapeHtml(entityLabel)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Requirement Type</td><td>${escapeHtml(payload.requirementType)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Customer Type</td><td>${escapeHtml(payload.customer.customerType)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Full Name</td><td>${escapeHtml(payload.customer.fullName)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Company</td><td>${escapeHtml(payload.customer.companyName || '—')}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Email</td><td>${escapeHtml(payload.customer.email)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Phone</td><td>${escapeHtml(`${payload.customer.dialCode} ${payload.customer.mobile}`)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Location</td><td>${escapeHtml(`${payload.customer.city ? payload.customer.city + ', ' : ''}${payload.customer.country}`)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Preferred Contact</td><td>${escapeHtml(payload.customer.preferredContactMethod)}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Remarks</td><td>${escapeHtml(payload.customer.remarks || '—')}</td></tr>
      <tr><td style="font-weight:700;color:#004E54;">Attachments</td><td>${escapeHtml(fileNames.length ? fileNames.join(', ') : 'None')}</td></tr>
    </table>
    <div style="margin-top:16px;padding:12px;background:#F6F8F7;border:1px solid #E1E6E8;border-radius:6px;">
      <p style="margin:0 0 8px;font-weight:700;color:#004E54;">Submitted Requirement Details</p>
      <pre style="margin:0;white-space:pre-wrap;font-family:Courier New,monospace;font-size:12px;color:#172227;">${escapeHtml(detailsBlock)}</pre>
    </div>`
  );

  const text = [
    `Terra Axis Group — New Quotation Request`,
    `Reference: ${reference}`,
    `Submitted: ${submittedAt}`,
    `Entity: ${entityLabel}`,
    `Requirement Type: ${payload.requirementType}`,
    `Customer: ${payload.customer.fullName} (${payload.customer.customerType})`,
    `Company: ${payload.customer.companyName || '-'}`,
    `Email: ${payload.customer.email}`,
    `Phone: ${payload.customer.dialCode} ${payload.customer.mobile}`,
    `Preferred Contact: ${payload.customer.preferredContactMethod}`,
    `Remarks: ${payload.customer.remarks || '-'}`,
    `Attachments: ${fileNames.length ? fileNames.join(', ') : 'None'}`,
    `\nDetails:\n${detailsBlock}`,
  ].join('\n');

  return { subject, html, text };
}

export function buildAcknowledgementEmail(options: {
  reference: string;
  customerName: string;
  summary: string;
  isGulfMinerals: boolean;
}) {
  const { reference, customerName, summary, isGulfMinerals } = options;
  const subject = `Thank You for Your Enquiry | Terra Axis Group | ${reference}`;

  const omanBlock = isGulfMinerals
    ? `\nOman Office: Gulf Minerals International Trading LLC, North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman\nEmail: info@gulfminerals.net`
    : '';

  const text = `Dear ${customerName},

Thank you for contacting Terra Axis Group. We have received your enquiry and our team will review the submitted requirements. Your enquiry reference number is ${reference}. Please retain this reference for future correspondence. We appreciate the opportunity to assist you.

Summary: ${summary}

Best regards,
Terra Axis Group
Dubai, United Arab Emirates
+971 58 642 5788
victory@terraaaxisgroup.com${omanBlock}`;

  const html = renderShell(
    `Enquiry Acknowledgement — ${reference}`,
    `<p style="margin:0 0 12px;">Dear ${escapeHtml(customerName)},</p>
     <p style="margin:0 0 12px;">Thank you for contacting Terra Axis Group. We have received your enquiry and our team will review the submitted requirements. Your enquiry reference number is <strong>${escapeHtml(reference)}</strong>. Please retain this reference for future correspondence. We appreciate the opportunity to assist you.</p>
     <p style="margin:0 0 16px;padding:12px;background:#F6F8F7;border:1px solid #E1E6E8;border-radius:6px;font-size:13px;"><strong>Summary:</strong> ${escapeHtml(summary)}</p>
     <p style="margin:0;">Best regards,<br/><strong>Terra Axis Group</strong><br/>Dubai, United Arab Emirates<br/>+971 58 642 5788<br/>victory@terraaaxisgroup.com</p>
     ${
       isGulfMinerals
         ? `<p style="margin:14px 0 0;padding-top:12px;border-top:1px solid #E1E6E8;font-size:13px;color:#33454A;"><strong>Gulf Minerals International Trading LLC</strong><br/>North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman<br/>info@gulfminerals.net</p>`
         : ''
     }`
  );

  return { subject, html, text };
}

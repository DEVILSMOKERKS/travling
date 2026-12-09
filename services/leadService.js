import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import nodemailer from 'nodemailer'
import * as XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const bundledDataDir = path.join(rootDir, 'data')
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME)
const dataDir = isServerless ? path.join(os.tmpdir(), 'himalayan-trails-data') : bundledDataDir
const leadsJsonPath = path.join(dataDir, 'leads.json')
const bundledLeadsJsonPath = path.join(bundledDataDir, 'leads.json')
const leadsXlsxPath = path.join(dataDir, 'leads.xlsx')
const leadsCsvPath = path.join(dataDir, 'leads.csv')

try {
  fs.mkdirSync(dataDir, { recursive: true })
} catch {
  // Ignore read-only fallback
}

export function getLeadEmailRecipient() {
  return (process.env.LEAD_EMAIL || 'kunalsainisbr@gmail.com').trim()
}

export function isSmtpConfigured() {
  return Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim())
}

function createTransporter() {
  if (!isSmtpConfigured()) return null
  const port = Number(process.env.SMTP_PORT || 587)
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim(),
    },
  })
}

export function readAllLeads() {
  try {
    const targetPath = fs.existsSync(leadsJsonPath)
      ? leadsJsonPath
      : (fs.existsSync(bundledLeadsJsonPath) ? bundledLeadsJsonPath : null)
    if (!targetPath) return []
    const raw = fs.readFileSync(targetPath, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function formatIstTime(isoString) {
  try {
    return new Date(isoString).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  } catch {
    return isoString
  }
}

function csvEscape(val) {
  const s = String(val ?? '')
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export function syncLeadSheets(leads) {
  const inquiryRows = leads.map((item) => ({
    'Lead ID': item.leadId || '',
    'Type': item.type || 'inquiry',
    'Date & Time (IST)': formatIstTime(item.createdAt),
    'Customer Name': item.name || '',
    'Phone / WhatsApp': item.phone || '',
    'Email': item.email || '',
    'Trek / Package': item.trekName || 'General / Custom',
    'Travellers': item.travelers ?? '',
    'Pickup / City': item.pickup || '',
    'Action / Source': item.source || item.action || 'Inquiry Form',
    'Page URL': item.page || '',
    'Estimated Value (INR)': item.estimatedTotal || '',
    'Status': item.status || 'New',
    'Email Alert': item.emailStatus || '',
    'Notes / Details': item.message || '',
  }))

  const clickRows = leads
    .filter((item) => item.type !== 'inquiry')
    .map((item) => ({
      'Lead ID': item.leadId || '',
      'Date & Time (IST)': formatIstTime(item.createdAt),
      'Action': item.action || '',
      'Source': item.source || '',
      'Trek / Package': item.trekName || '',
      'Email / Phone': item.email || item.phone || '',
      'Page': item.page || '',
      'Details': item.message || '',
    }))

  const workbook = XLSX.utils.book_new()
  const mainSheet = XLSX.utils.json_to_sheet(
    inquiryRows.length
      ? inquiryRows
      : [{
          'Lead ID': '',
          'Type': '',
          'Date & Time (IST)': '',
          'Customer Name': '',
          'Phone / WhatsApp': '',
          'Email': '',
          'Trek / Package': '',
          'Travellers': '',
          'Pickup / City': '',
          'Action / Source': '',
          'Page URL': '',
          'Estimated Value (INR)': '',
          'Status': '',
          'Email Alert': '',
          'Notes / Details': '',
        }]
  )
  mainSheet['!cols'] = [
    { wch: 15 }, { wch: 12 }, { wch: 22 }, { wch: 22 }, { wch: 18 },
    { wch: 26 }, { wch: 28 }, { wch: 10 }, { wch: 18 }, { wch: 24 },
    { wch: 24 }, { wch: 18 }, { wch: 14 }, { wch: 18 }, { wch: 42 },
  ]
  XLSX.utils.book_append_sheet(workbook, mainSheet, 'All Leads & Inquiries')

  const clicksSheet = XLSX.utils.json_to_sheet(
    clickRows.length
      ? clickRows
      : [{ 'Lead ID': '', 'Date & Time (IST)': '', 'Action': '', 'Source': '', 'Trek / Package': '', 'Email / Phone': '', 'Page': '', 'Details': '' }]
  )
  clicksSheet['!cols'] = [
    { wch: 15 }, { wch: 22 }, { wch: 20 }, { wch: 24 }, { wch: 28 }, { wch: 26 }, { wch: 24 }, { wch: 36 },
  ]
  XLSX.utils.book_append_sheet(workbook, clicksSheet, 'Click Events')

  try {
    XLSX.writeFile(workbook, leadsXlsxPath)

    const headers = Object.keys(inquiryRows[0] || {
      'Lead ID': '',
      'Type': '',
      'Date & Time (IST)': '',
      'Customer Name': '',
      'Phone / WhatsApp': '',
      'Email': '',
      'Trek / Package': '',
      'Travellers': '',
      'Pickup / City': '',
      'Action / Source': '',
      'Page URL': '',
      'Estimated Value (INR)': '',
      'Status': '',
      'Email Alert': '',
      'Notes / Details': '',
    })
    const csvLines = [
      headers.map(csvEscape).join(','),
      ...inquiryRows.map((row) => headers.map((h) => csvEscape(row[h])).join(',')),
    ]
    fs.writeFileSync(leadsCsvPath, `\uFEFF${csvLines.join('\r\n')}`, 'utf8')
  } catch (err) {
    console.warn('[Excel Sync] Could not write sheet:', err.message)
  }

  return { leadsXlsxPath, leadsCsvPath }
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export async function sendLeadEmail(lead) {
  const recipient = getLeadEmailRecipient()
  const transporter = createTransporter()

  const isInquiry = lead.type === 'inquiry'
  const subjectPrefix = isInquiry ? 'New Trek Inquiry' : `New Lead (${lead.action || 'Click'})`
  const subject = `[Himalayan Trails] ${subjectPrefix}: ${lead.trekName || lead.name || lead.email || lead.source || 'Website Lead'}`

  const textBody = [
    `${subjectPrefix} - ${lead.leadId}`,
    `Time (IST): ${formatIstTime(lead.createdAt)}`,
    lead.name ? `Name: ${lead.name}` : '',
    lead.phone ? `Phone / WhatsApp: ${lead.phone}` : '',
    lead.email ? `Email: ${lead.email}` : '',
    lead.trekName ? `Trek: ${lead.trekName}` : '',
    lead.travelers ? `Travellers: ${lead.travelers}` : '',
    lead.pickup ? `Pickup City: ${lead.pickup}` : '',
    lead.source ? `Source / Action: ${lead.source}` : '',
    lead.page ? `Page: ${lead.page}` : '',
    lead.estimatedTotal ? `Estimated Total: INR ${lead.estimatedTotal}` : '',
    lead.message ? `Notes: ${lead.message}` : '',
    '',
    `Saved to Excel Sheet: ${leadsXlsxPath}`,
  ].filter(Boolean).join('\n')

  const htmlRows = [
    ['Lead ID', lead.leadId],
    ['Lead Type', isInquiry ? 'Trek Inquiry / Booking Request' : `Lead Action (${lead.action || 'Click'})`],
    ['Date & Time (IST)', formatIstTime(lead.createdAt)],
    ['Customer Name', lead.name || '—'],
    ['Phone / WhatsApp', lead.phone || '—'],
    ['Email', lead.email || '—'],
    ['Trek / Package', lead.trekName || 'General / Custom'],
    ['Travellers', lead.travelers || '—'],
    ['Pickup City', lead.pickup || '—'],
    ['Source / Button', lead.source || 'Website'],
    ['Page Path', lead.page || '/'],
    ['Estimated Total', lead.estimatedTotal ? `₹${Number(lead.estimatedTotal).toLocaleString('en-IN')}` : '—'],
    ['Message / Notes', lead.message || '—'],
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2ddd1;font-weight:700;color:#0f2622;width:165px;">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e2ddd1;color:#162623;">${escapeHtml(value)}</td></tr>`
    )
    .join('')

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e2ddd1;border-radius:12px;overflow:hidden;background:#ffffff;">
      <div style="background:#0f2622;color:#ffffff;padding:18px 24px;">
        <p style="margin:0;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#f6be84;">Himalayan Trails Lead Alert</p>
        <h2 style="margin:6px 0 0;font-size:20px;">${escapeHtml(subjectPrefix)}${lead.trekName ? ` — ${escapeHtml(lead.trekName)}` : ''}</h2>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">${htmlRows}</table>
        <p style="margin:18px 0 0;font-size:12px;color:#556662;">
          This lead has also been logged to your Excel sheet (<code>data/leads.xlsx</code>).
        </p>
      </div>
    </div>
  `

  if (!transporter) {
    console.log(`[Nodemailer] SMTP_PASS not set in .env — logged email alert for ${recipient}: ${subject}`)
    return { sent: false, status: 'pending_smtp_config', recipient }
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `Himalayan Trails <${process.env.SMTP_USER}>`,
      to: recipient,
      replyTo: lead.email || undefined,
      subject,
      text: textBody,
      html: htmlBody,
    })
    console.log(`[Nodemailer] Lead email sent to ${recipient}: ${lead.leadId}`)
    return { sent: true, status: `sent:${recipient}`, recipient }
  } catch (err) {
    console.error(`[Nodemailer] Failed to send email to ${recipient}:`, err.message)
    return { sent: false, status: `error:${err.message}`, recipient }
  }
}

async function forwardToGoogleSheets(lead) {
  const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim()
  if (!webhookUrl) return
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(4000),
    })
  } catch (err) {
    console.warn('[Google Sheets Webhook] Forward failed:', err.message)
  }
}

export async function recordLeadAndNotify(rawLead, { sendEmail = true } = {}) {
  const existing = readAllLeads()
  const lead = {
    leadId: rawLead.leadId || `LD-${Date.now().toString().slice(-7)}`,
    type: rawLead.type || 'inquiry',
    createdAt: rawLead.createdAt || new Date().toISOString(),
    name: rawLead.name || '',
    phone: rawLead.phone || '',
    email: rawLead.email || '',
    trekName: rawLead.trekName || '',
    travelers: rawLead.travelers ?? '',
    pickup: rawLead.pickup || '',
    action: rawLead.action || '',
    source: rawLead.source || '',
    page: rawLead.page || '',
    estimatedTotal: rawLead.estimatedTotal || '',
    status: rawLead.status || 'New',
    message: rawLead.message || '',
    emailStatus: 'pending',
  }

  if (sendEmail) {
    const emailResult = await sendLeadEmail(lead)
    lead.emailStatus = emailResult.status
  } else {
    lead.emailStatus = 'skipped'
  }

  const updated = [lead, ...existing].slice(0, 2000)
  try {
    fs.mkdirSync(dataDir, { recursive: true })
    fs.writeFileSync(leadsJsonPath, JSON.stringify(updated, null, 2), 'utf8')
  } catch (err) {
    console.warn('[Lead Store] Could not write leads.json:', err.message)
  }
  syncLeadSheets(updated)
  void forwardToGoogleSheets(lead)

  return lead
}

export function getLeadExportPaths() {
  if (!fs.existsSync(leadsXlsxPath) || !fs.existsSync(leadsCsvPath)) {
    syncLeadSheets(readAllLeads())
  }
  return { leadsXlsxPath, leadsCsvPath, leadsJsonPath }
}

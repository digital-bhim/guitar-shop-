import "server-only";

import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { google, sheets_v4 } from "googleapis";
import { products } from "@/data/products";

const ORDERS_SHEET = "Orders";
const HEADER_ROW = 6;
const COLUMN_COUNT = 16;

export type CheckoutCustomer = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  note: string;
};

export type CheckoutItem = { slug: string; quantity: number };

export class OrderInputError extends Error {}

type OrderLine = {
  slug: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
};

export type Order = {
  id: string;
  orderedAt: Date;
  customer: CheckoutCustomer;
  items: OrderLine[];
  itemCount: number;
  subtotal: number;
  delivery: number;
  total: number;
  payment: "Cash on delivery";
};

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export function createOrder(input: { customer?: Partial<CheckoutCustomer>; items?: CheckoutItem[] }): Order {
  const customer: CheckoutCustomer = {
    name: cleanText(input.customer?.name, 100),
    email: cleanText(input.customer?.email, 180).toLowerCase(),
    phone: cleanText(input.customer?.phone, 40),
    address: cleanText(input.customer?.address, 300),
    city: cleanText(input.customer?.city, 100),
    note: cleanText(input.customer?.note, 500),
  };

  if (!customer.name || !customer.email || !customer.phone || !customer.address || !customer.city) {
    throw new OrderInputError("Please complete all required customer and delivery fields.");
  }
  if (!/^\S+@\S+\.\S+$/.test(customer.email)) throw new OrderInputError("Please enter a valid email address.");
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 25) {
    throw new OrderInputError("Your cart is empty or contains too many products.");
  }

  const items = input.items.map((item) => {
    const product = products.find((candidate) => candidate.slug === item.slug);
    const quantity = Number(item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new OrderInputError("One or more cart items are invalid. Please refresh your cart and try again.");
    }
    return {
      slug: product.slug,
      name: product.name,
      quantity,
      price: product.price,
      total: product.price * quantity,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const delivery = 0;
  const datePart = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return {
    id: `NGH-${datePart}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    orderedAt: new Date(),
    customer,
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    delivery,
    total: subtotal + delivery,
    payment: "Cash on delivery",
  };
}

function getSheetsClient() {
  const auth = new google.auth.JWT({
    email: requiredEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
    key: requiredEnv("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth });
}

function rgb(hex: string) {
  const value = hex.replace("#", "");
  return {
    red: parseInt(value.slice(0, 2), 16) / 255,
    green: parseInt(value.slice(2, 4), 16) / 255,
    blue: parseInt(value.slice(4, 6), 16) / 255,
  };
}

async function initializeOrdersSheet(sheets: sheets_v4.Sheets, spreadsheetId: string, sheetId: number) {
  const values = [
    ["Nepal Guitar House Orders"],
    ["Live order register. Update Status as each order moves from New to Confirmed, Fulfilled or Cancelled."],
    ["Total orders", "=COUNTA(A7:A)", "", "Revenue", "=SUM(L7:L)", "", "New orders", '=COUNTIF(N7:N,"New")', "", "Last order", '=IF(COUNTA(B7:B)=0,"—",MAX(B7:B))'],
    [],
    [],
    ["Order ID", "Ordered at", "Customer", "Email", "Phone", "Delivery address", "City", "Items", "Quantity", "Subtotal (NPR)", "Delivery (NPR)", "Total (NPR)", "Payment", "Status", "Email status", "Customer note"],
  ];

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${ORDERS_SHEET}!A1:P6`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });

  const requests: sheets_v4.Schema$Request[] = [
    { mergeCells: { range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: COLUMN_COUNT }, mergeType: "MERGE_ALL" } },
    { mergeCells: { range: { sheetId, startRowIndex: 1, endRowIndex: 2, startColumnIndex: 0, endColumnIndex: COLUMN_COUNT }, mergeType: "MERGE_ALL" } },
    { updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: HEADER_ROW, hideGridlines: true } }, fields: "gridProperties.frozenRowCount,gridProperties.hideGridlines" } },
    { repeatCell: { range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: COLUMN_COUNT }, cell: { userEnteredFormat: { backgroundColor: rgb("#171717"), textFormat: { foregroundColor: rgb("#FFFFFF"), bold: true, fontFamily: "Arial", fontSize: 16 }, horizontalAlignment: "LEFT", verticalAlignment: "MIDDLE" } }, fields: "userEnteredFormat" } },
    { repeatCell: { range: { sheetId, startRowIndex: 1, endRowIndex: 2, startColumnIndex: 0, endColumnIndex: COLUMN_COUNT }, cell: { userEnteredFormat: { backgroundColor: rgb("#171717"), textFormat: { foregroundColor: rgb("#D8D8D8"), italic: true, fontFamily: "Arial", fontSize: 10 }, horizontalAlignment: "LEFT", verticalAlignment: "MIDDLE" } }, fields: "userEnteredFormat" } },
    { repeatCell: { range: { sheetId, startRowIndex: 2, endRowIndex: 3, startColumnIndex: 0, endColumnIndex: 12 }, cell: { userEnteredFormat: { backgroundColor: rgb("#F4E7D2"), textFormat: { foregroundColor: rgb("#252525"), fontFamily: "Arial", fontSize: 10, bold: true }, verticalAlignment: "MIDDLE", borders: { bottom: { style: "SOLID", color: rgb("#D4A24C") } } } }, fields: "userEnteredFormat" } },
    { repeatCell: { range: { sheetId, startRowIndex: 2, endRowIndex: 3, startColumnIndex: 1, endColumnIndex: 2 }, cell: { userEnteredFormat: { numberFormat: { type: "NUMBER", pattern: "#,##0" }, horizontalAlignment: "RIGHT" } }, fields: "userEnteredFormat.numberFormat,userEnteredFormat.horizontalAlignment" } },
    { repeatCell: { range: { sheetId, startRowIndex: 2, endRowIndex: 3, startColumnIndex: 4, endColumnIndex: 5 }, cell: { userEnteredFormat: { numberFormat: { type: "NUMBER", pattern: '"NPR" #,##0' }, horizontalAlignment: "RIGHT" } }, fields: "userEnteredFormat.numberFormat,userEnteredFormat.horizontalAlignment" } },
    { repeatCell: { range: { sheetId, startRowIndex: 2, endRowIndex: 3, startColumnIndex: 7, endColumnIndex: 8 }, cell: { userEnteredFormat: { numberFormat: { type: "NUMBER", pattern: "#,##0" }, horizontalAlignment: "RIGHT" } }, fields: "userEnteredFormat.numberFormat,userEnteredFormat.horizontalAlignment" } },
    { repeatCell: { range: { sheetId, startRowIndex: 2, endRowIndex: 3, startColumnIndex: 10, endColumnIndex: 11 }, cell: { userEnteredFormat: { numberFormat: { type: "DATE_TIME", pattern: "yyyy-mm-dd hh:mm" }, horizontalAlignment: "RIGHT" } }, fields: "userEnteredFormat.numberFormat,userEnteredFormat.horizontalAlignment" } },
    { repeatCell: { range: { sheetId, startRowIndex: 5, endRowIndex: 6, startColumnIndex: 0, endColumnIndex: COLUMN_COUNT }, cell: { userEnteredFormat: { backgroundColor: rgb("#7E1111"), textFormat: { foregroundColor: rgb("#FFFFFF"), bold: true, fontFamily: "Arial", fontSize: 10 }, horizontalAlignment: "CENTER", verticalAlignment: "MIDDLE", wrapStrategy: "WRAP", borders: { bottom: { style: "SOLID_MEDIUM", color: rgb("#D4A24C") } } } }, fields: "userEnteredFormat" } },
    { repeatCell: { range: { sheetId, startRowIndex: 6, startColumnIndex: 0, endColumnIndex: COLUMN_COUNT }, cell: { userEnteredFormat: { textFormat: { foregroundColor: rgb("#252525"), fontFamily: "Arial", fontSize: 10 }, verticalAlignment: "MIDDLE", wrapStrategy: "CLIP" } }, fields: "userEnteredFormat" } },
    { repeatCell: { range: { sheetId, startRowIndex: 6, startColumnIndex: 1, endColumnIndex: 2 }, cell: { userEnteredFormat: { numberFormat: { type: "DATE_TIME", pattern: "yyyy-mm-dd hh:mm" } } }, fields: "userEnteredFormat.numberFormat" } },
    { repeatCell: { range: { sheetId, startRowIndex: 6, startColumnIndex: 9, endColumnIndex: 12 }, cell: { userEnteredFormat: { numberFormat: { type: "NUMBER", pattern: '"NPR" #,##0' }, horizontalAlignment: "RIGHT" } }, fields: "userEnteredFormat.numberFormat,userEnteredFormat.horizontalAlignment" } },
    { repeatCell: { range: { sheetId, startRowIndex: 6, startColumnIndex: 5, endColumnIndex: 6 }, cell: { userEnteredFormat: { wrapStrategy: "WRAP" } }, fields: "userEnteredFormat.wrapStrategy" } },
    { repeatCell: { range: { sheetId, startRowIndex: 6, startColumnIndex: 7, endColumnIndex: 8 }, cell: { userEnteredFormat: { wrapStrategy: "WRAP" } }, fields: "userEnteredFormat.wrapStrategy" } },
    { repeatCell: { range: { sheetId, startRowIndex: 6, startColumnIndex: 15, endColumnIndex: 16 }, cell: { userEnteredFormat: { wrapStrategy: "WRAP" } }, fields: "userEnteredFormat.wrapStrategy" } },
    { addBanding: { bandedRange: { range: { sheetId, startRowIndex: 5, endRowIndex: 1000, startColumnIndex: 0, endColumnIndex: COLUMN_COUNT }, rowProperties: { headerColor: rgb("#7E1111"), firstBandColor: rgb("#FFFFFF"), secondBandColor: rgb("#F8F5F0") } } } },
    { setBasicFilter: { filter: { range: { sheetId, startRowIndex: 5, endRowIndex: 1000, startColumnIndex: 0, endColumnIndex: COLUMN_COUNT } } } },
    { setDataValidation: { range: { sheetId, startRowIndex: 6, endRowIndex: 1000, startColumnIndex: 13, endColumnIndex: 14 }, rule: { condition: { type: "ONE_OF_LIST", values: [{ userEnteredValue: "New" }, { userEnteredValue: "Confirmed" }, { userEnteredValue: "Fulfilled" }, { userEnteredValue: "Cancelled" }] }, strict: true, showCustomUi: true } } },
    {
      addConditionalFormatRule: {
        index: 0,
        rule: {
          ranges: [{ sheetId, startRowIndex: 6, endRowIndex: 1000, startColumnIndex: 13, endColumnIndex: 14 }],
          booleanRule: {
            condition: { type: "TEXT_EQ", values: [{ userEnteredValue: "New" }] },
            format: { backgroundColor: rgb("#FFF0C2"), textFormat: { foregroundColor: rgb("#7A4B00"), bold: true } },
          },
        },
      },
    },
    {
      addConditionalFormatRule: {
        index: 1,
        rule: {
          ranges: [{ sheetId, startRowIndex: 6, endRowIndex: 1000, startColumnIndex: 13, endColumnIndex: 14 }],
          booleanRule: {
            condition: { type: "TEXT_EQ", values: [{ userEnteredValue: "Confirmed" }] },
            format: { backgroundColor: rgb("#DDF3E4"), textFormat: { foregroundColor: rgb("#176B37"), bold: true } },
          },
        },
      },
    },
    {
      addConditionalFormatRule: {
        index: 2,
        rule: {
          ranges: [{ sheetId, startRowIndex: 6, endRowIndex: 1000, startColumnIndex: 13, endColumnIndex: 14 }],
          booleanRule: {
            condition: { type: "TEXT_EQ", values: [{ userEnteredValue: "Cancelled" }] },
            format: { backgroundColor: rgb("#FBE0E0"), textFormat: { foregroundColor: rgb("#A11D1D"), bold: true } },
          },
        },
      },
    },
  ];

  const widths = [150, 145, 165, 210, 125, 260, 120, 300, 85, 115, 115, 115, 140, 105, 135, 240];
  widths.forEach((pixelSize, index) => requests.push({ updateDimensionProperties: { range: { sheetId, dimension: "COLUMNS", startIndex: index, endIndex: index + 1 }, properties: { pixelSize }, fields: "pixelSize" } }));
  requests.push(
    { updateDimensionProperties: { range: { sheetId, dimension: "ROWS", startIndex: 0, endIndex: 1 }, properties: { pixelSize: 38 }, fields: "pixelSize" } },
    { updateDimensionProperties: { range: { sheetId, dimension: "ROWS", startIndex: 1, endIndex: 2 }, properties: { pixelSize: 30 }, fields: "pixelSize" } },
    { updateDimensionProperties: { range: { sheetId, dimension: "ROWS", startIndex: 2, endIndex: 3 }, properties: { pixelSize: 34 }, fields: "pixelSize" } },
    { updateDimensionProperties: { range: { sheetId, dimension: "ROWS", startIndex: 5, endIndex: 6 }, properties: { pixelSize: 36 }, fields: "pixelSize" } },
    { updateDimensionProperties: { range: { sheetId, dimension: "ROWS", startIndex: 6, endIndex: 1000 }, properties: { pixelSize: 38 }, fields: "pixelSize" } },
  );

  await sheets.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests } });
}

async function ensureOrdersSheet(sheets: sheets_v4.Sheets, spreadsheetId: string) {
  const metadata = await sheets.spreadsheets.get({ spreadsheetId, includeGridData: false });
  let sheet = metadata.data.sheets?.find((candidate) => candidate.properties?.title === ORDERS_SHEET);
  if (!sheet?.properties?.sheetId) {
    const created = await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests: [{ addSheet: { properties: { title: ORDERS_SHEET, gridProperties: { rowCount: 1000, columnCount: COLUMN_COUNT } } } }] },
    });
    const properties = created.data.replies?.[0]?.addSheet?.properties;
    if (properties?.sheetId == null) throw new Error("Unable to create the Orders sheet.");
    sheet = { properties };
  }

  const sheetId = sheet?.properties?.sheetId;
  if (sheetId == null) throw new Error("Unable to access the Orders sheet.");
  const existing = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${ORDERS_SHEET}!A1:P6` });
  if (!existing.data.values?.length) await initializeOrdersSheet(sheets, spreadsheetId, sheetId);
  return sheetId;
}

function sheetDate(date: Date) {
  return date.toLocaleString("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).replace(",", "");
}

export async function saveOrder(order: Order) {
  const spreadsheetId = requiredEnv("GOOGLE_SHEET_ID");
  const sheets = getSheetsClient();
  await ensureOrdersSheet(sheets, spreadsheetId);
  const itemSummary = order.items.map((item) => `${item.name} × ${item.quantity}`).join("\n");
  const response = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${ORDERS_SHEET}!A:P`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "OVERWRITE",
    requestBody: { values: [[
      order.id,
      sheetDate(order.orderedAt),
      order.customer.name,
      order.customer.email,
      order.customer.phone,
      order.customer.address,
      order.customer.city,
      itemSummary,
      order.itemCount,
      order.subtotal,
      order.delivery,
      order.total,
      order.payment,
      "New",
      "Sending",
      order.customer.note,
    ]] },
  });
  const updatedRange = response.data.updates?.updatedRange;
  if (!updatedRange) throw new Error("The order could not be confirmed in Google Sheets.");
  const match = updatedRange.match(/!(?:[A-Z]+)(\d+):/);
  return { sheets, spreadsheetId, row: match ? Number(match[1]) : undefined };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] ?? character);
}

function money(value: number) {
  return `NPR ${value.toLocaleString("en-IN")}`;
}

function emailLayout(title: string, intro: string, order: Order, storeCopy = false) {
  const rows = order.items.map((item) => `<tr><td style="padding:12px 0;border-bottom:1px solid #ece5dc;color:#222">${escapeHtml(item.name)} <span style="color:#777">× ${item.quantity}</span></td><td style="padding:12px 0;border-bottom:1px solid #ece5dc;text-align:right;color:#222">${money(item.total)}</td></tr>`).join("");
  return `<!doctype html><html><body style="margin:0;background:#f4f1ed;font-family:Arial,sans-serif;color:#222"><div style="max-width:680px;margin:0 auto;padding:32px 16px"><div style="background:#171717;padding:26px 30px;color:white;border-top:4px solid #d4a24c"><div style="font-size:12px;letter-spacing:2px;color:#d4a24c;font-weight:700">NEPAL GUITAR HOUSE</div><h1 style="margin:9px 0 0;font-size:28px">${title}</h1></div><div style="background:white;padding:30px"><p style="margin-top:0;line-height:1.6;color:#555">${intro}</p><div style="background:#faf7f2;border-left:4px solid #c62828;padding:16px 18px;margin:24px 0"><strong>Order ${escapeHtml(order.id)}</strong><br><span style="color:#777;font-size:14px">Cash on delivery</span></div><table style="width:100%;border-collapse:collapse">${rows}<tr><td style="padding-top:18px;font-weight:700">Order total</td><td style="padding-top:18px;text-align:right;font-size:20px;font-weight:700;color:#7e1111">${money(order.total)}</td></tr></table>${storeCopy ? `<div style="margin-top:26px;padding-top:20px;border-top:1px solid #ece5dc"><strong>Customer</strong><p style="line-height:1.6;color:#555">${escapeHtml(order.customer.name)}<br>${escapeHtml(order.customer.email)}<br>${escapeHtml(order.customer.phone)}<br>${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.city)}</p>${order.customer.note ? `<p style="line-height:1.6;color:#555"><strong>Note:</strong> ${escapeHtml(order.customer.note)}</p>` : ""}</div>` : `<p style="margin:28px 0 0;line-height:1.6;color:#555">We will contact you to confirm availability and delivery details. Keep this email for your records.</p>`}</div><div style="padding:18px 30px;background:#7e1111;color:#f4d9d9;font-size:12px">Find your sound. Play your story.</div></div></body></html>`;
}

export async function sendOrderEmails(order: Order) {
  const user = requiredEnv("GMAIL_USER");
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass: requiredEnv("GMAIL_APP_PASSWORD").replaceAll(" ", "") },
  });
  const from = `"Nepal Guitar House" <${user}>`;
  const storeEmail = requiredEnv("STORE_EMAIL");
  await Promise.all([
    transporter.sendMail({
      from,
      to: order.customer.email,
      replyTo: storeEmail,
      subject: `Order confirmed: ${order.id}`,
      text: `Thank you for your order ${order.id}. Total: ${money(order.total)}. We will contact you to confirm delivery.`,
      html: emailLayout("Your order is confirmed", `Thank you, ${escapeHtml(order.customer.name)}. We received your order and sent the details below to our team.`, order),
    }),
    transporter.sendMail({
      from,
      to: storeEmail,
      replyTo: order.customer.email,
      subject: `New order ${order.id} from ${order.customer.name}`,
      text: `New order ${order.id} from ${order.customer.name}. Total: ${money(order.total)}.`,
      html: emailLayout("New website order", "A new order was placed through the Nepal Guitar House website.", order, true),
    }),
  ]);
}

export async function updateEmailStatus(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  row: number | undefined,
  status: string,
) {
  if (!row) return;
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${ORDERS_SHEET}!O${row}`,
    valueInputOption: "RAW",
    requestBody: { values: [[status]] },
  });
}

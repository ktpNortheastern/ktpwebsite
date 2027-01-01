// Run once from the editor with the private response tab selected.
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getActiveSheet();
  headersFor(sheet);
  const settings = PropertiesService.getScriptProperties();
  settings.setProperties({
    // Kept on later runs so the server's copy stays valid.
    RUSH_SCRIPT_SECRET: settings.getProperty("RUSH_SCRIPT_SECRET") || Utilities.getUuid(),
    SHEET_ID: book.getId(),
    TAB_ID: String(sheet.getSheetId()),
  });
}

// The first five match the Google Form's response columns.
const ANSWERS = ["Name (First & last)", "Northeastern email", "Phone Number", "Major", "Current Year at Northeastern"];
const METADATA = ["Submission ID", "Timestamp"];

// Chairs can add their own columns. Only the ones above must appear exactly once.
function headersFor(sheet) {
  const headers = sheet.getRange(1, 1, 1, Math.max(1, sheet.getLastColumn()))
    .getValues()[0].map(value => String(value).trim());
  const count = key => headers.filter(header => header === key).length;
  if (ANSWERS.some(key => count(key) !== 1) || METADATA.some(key => count(key) > 1)) {
    throw new Error("Check the response headers in row 1");
  }
  const missing = METADATA.filter(key => !headers.includes(key));
  if (missing.length) {
    sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]);
    SpreadsheetApp.flush();
  }
  return headers.concat(missing);
}

// Match /api/rush. The server checks the honeypot and leaves it out of this request.
function validEntry(entry) {
  const required = (value, limit) =>
    typeof value === "string" && value.length <= limit && value.trim() !== "";
  return required(entry.id, 36) && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(entry.id) &&
    required(entry.name, 100) && required(entry.major, 120) && required(entry.year, 100) &&
    required(entry.email, 254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email) &&
    required(entry.phone, 30) && /^\+?(?:[ ().-]*[0-9]){7,15}[ ().-]*$/.test(entry.phone);
}

function doPost(event) {
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty("RUSH_SCRIPT_SECRET");
  let entry;
  try {
    entry = JSON.parse(event?.postData?.contents);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return reply({ saved: false });
  }
  if (!secret || entry?.secret !== secret || !validEntry(entry)) return reply({ saved: false });

  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const sheet = SpreadsheetApp.openById(settings.getProperty("SHEET_ID"))
      .getSheetById(Number(settings.getProperty("TAB_ID")));
    const headers = headersFor(sheet);
    const answers = [entry.name, entry.email, entry.phone, entry.major, entry.year];
    const values = { "Submission ID": entry.id };
    ANSWERS.forEach((key, i) => values[key] = answers[i]);

    // A retry may arrive after a successful write whose response was lost.
    const idColumn = headers.indexOf("Submission ID") + 1;
    const last = sheet.getLastRow();
    const existing = last > 1 && sheet.getRange(2, idColumn, last - 1, 1)
      .createTextFinder(entry.id).matchEntireCell(true).findNext();
    const row = sheet.getRange(existing ? existing.getRow() : last + 1, 1, 1, headers.length);
    if (!existing) {
      // The apostrophe keeps applicant text literal, even if it looks like a formula.
      // The ID is ours and stays bare so a retry can always find it.
      row.setValues([headers.map(key => key === "Timestamp" ? new Date() :
        key === "Submission ID" ? entry.id :
        ANSWERS.includes(key) ? "'" + values[key] : "")]);
      SpreadsheetApp.flush();
    }

    // A column formatted as plain text keeps the apostrophe as part of the value.
    const savedRow = row.getValues()[0];
    const saved = headers.every((key, i) =>
      key === "Timestamp" ? Boolean(savedRow[i]) :
      !(key in values) || [values[key], "'" + values[key]].includes(savedRow[i]));
    return reply({ saved, id: entry.id });
  } finally {
    lock.releaseLock();
  }
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

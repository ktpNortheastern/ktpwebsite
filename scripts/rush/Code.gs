// Run once from the editor with the private response tab selected.
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getActiveSheet();
  headersFor(sheet);
  PropertiesService.getScriptProperties().setProperties({
    SHEET_ID: book.getId(),
    TAB_ID: String(sheet.getSheetId()),
  });
}

function headersFor(sheet) {
  const headers = sheet.getRange(1, 1, 1, Math.max(1, sheet.getLastColumn()))
    .getValues()[0].map(value => String(value).trim());
  const required = ["Name", "Email", "Phone", "Year", "Major", "Questions"];
  const metadata = ["Submission ID", "Timestamp"];
  if (new Set(headers).size !== headers.length ||
      !required.every(key => headers.includes(key)) ||
      headers.some(key => !required.includes(key) && !metadata.includes(key))) {
    throw new Error("Check the response headers in row 1");
  }
  const missing = metadata.filter(key => !headers.includes(key));
  if (missing.length) {
    sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]);
    SpreadsheetApp.flush();
  }
  return headers.concat(missing);
}

function doPost(event) {
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty("RUSH_SCRIPT_SECRET");
  const entry = JSON.parse(event.postData.contents);
  if (!secret || entry.secret !== secret) return reply({ saved: false });

  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const sheet = SpreadsheetApp.openById(settings.getProperty("SHEET_ID"))
      .getSheetById(Number(settings.getProperty("TAB_ID")));
    const headers = headersFor(sheet);
    const values = {
      "Submission ID": entry.id,
      Name: entry.name,
      Email: entry.email,
      Phone: entry.phone,
      Year: entry.year,
      Major: entry.major,
      Questions: entry.questions,
    };

    // A retry may arrive after a successful write whose response was lost.
    const idColumn = headers.indexOf("Submission ID") + 1;
    const last = sheet.getLastRow();
    const existing = last > 1 && sheet.getRange(2, idColumn, last - 1, 1)
      .createTextFinder(entry.id).matchEntireCell(true).findNext();
    const row = sheet.getRange(existing ? existing.getRow() : last + 1, 1, 1, headers.length);
    if (!existing) {
      // Treat applicant text as literal, even if it starts with a formula.
      row.setValues([headers.map(key => key === "Timestamp" ? new Date() :
        values[key] ? "'" + values[key] : "")]);
      SpreadsheetApp.flush();
    }

    const savedRow = row.getValues()[0];
    const saved = headers.every((key, i) =>
      key === "Timestamp" ? Boolean(savedRow[i]) : savedRow[i] === values[key]);
    return reply({ saved, id: entry.id });
  } finally {
    lock.releaseLock();
  }
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

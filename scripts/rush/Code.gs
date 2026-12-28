// Bind this script to the chairs' private sheet. See README.md for setup.
function doPost(event) {
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty("RUSH_SCRIPT_SECRET");
  const entry = JSON.parse(event.postData.contents);
  if (!secret || entry.secret !== secret) return reply({ saved: false });

  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const sheet = SpreadsheetApp.openById(settings.getProperty("SHEET_ID"))
      .getSheetByName("Website");
    const headers = sheet.getRange(1, 1, 1, 4).getValues()[0];
    if (headers.join("|") !== "Submission ID|Timestamp|Name|Email") {
      throw new Error("Check the Website tab headers");
    }

    // A retry can arrive after a successful write whose response was lost.
    const existing = sheet.getRange("A:A").createTextFinder(entry.id)
      .matchEntireCell(true).findNext();
    const row = existing ? existing.getRow() : sheet.getLastRow() + 1;
    if (!existing) {
      sheet.getRange(row, 1, 1, 4).setValues([[
        entry.id, new Date(), literal(entry.name), literal(entry.email)
      ]]);
      SpreadsheetApp.flush();
    }

    const [id, , name, email] = sheet.getRange(row, 1, 1, 4).getValues()[0];
    return reply({ saved: id === entry.id && name === entry.name && email === entry.email, id: entry.id });
  } finally {
    lock.releaseLock();
  }
}

function literal(value) {
  // Keep spreadsheet formulas and numeric-looking names as plain text.
  return "'" + value;
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

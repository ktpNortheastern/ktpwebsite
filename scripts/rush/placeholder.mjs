// Local only. Run Code.gs against a disposable, in-memory tab with shuffled headers.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { runInNewContext } from "node:vm";

const rows = [["Major", "Name (First & last)", "Notes", "Phone Number", "Current Year at Northeastern", "Northeastern email"]];
const sheet = {
  getSheetId: () => 42,
  getLastColumn: () => rows[0].length,
  getLastRow: () => rows.length,
  getRange(row, column, height, width) {
    const read = () => rows.slice(row - 1, row - 1 + height)
      .map(cells => cells.slice(column - 1, column - 1 + width));
    return {
      getValues: read,
      setValues([values]) {
        const cells = rows[row - 1] ??= [];
        values.forEach((value, i) => {
          cells[column - 1 + i] = typeof value === "string" ? value.replace(/^'/, "") : value;
        });
      },
      createTextFinder(id) {
        const index = read().findIndex(([value]) => value === id);
        return { matchEntireCell: () => ({
          findNext: () => index < 0 ? null : { getRow: () => row + index },
        }) };
      },
    };
  },
};

const book = {
  getId: () => "placeholder",
  getActiveSheet: () => sheet,
  getSheetById: id => id === 42 ? sheet : null,
};
const properties = { RUSH_SCRIPT_SECRET: "local-only" };
const script = {
  PropertiesService: { getScriptProperties: () => ({
    getProperty: key => properties[key],
    setProperties: values => Object.assign(properties, values),
  }) },
  SpreadsheetApp: {
    getActiveSpreadsheet: () => book,
    openById: id => id === book.getId() ? book : null,
    flush() {},
  },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { MimeType: {}, createTextOutput: text => ({ setMimeType: () => text }) },
};
runInNewContext(readFileSync(new URL("./Code.gs", import.meta.url), "utf8"), script);
script.setup();

createServer(async (request, response) => {
  if (request.method !== "POST") return response.writeHead(405).end();
  try {
    let contents = "";
    for await (const chunk of request) contents += chunk;
    const before = rows.length;
    const result = script.doPost({ postData: { contents } });
    console.log("Rows saved:", rows.length - 1);
    if (process.argv.includes("--delay") && before !== rows.length) {
      await new Promise(resolve => setTimeout(resolve, 9500));
    }
    response.end(result);
  } catch (error) {
    console.error("Placeholder request failed", error.name);
    response.writeHead(500).end();
  }
}).listen(43148, "127.0.0.1");

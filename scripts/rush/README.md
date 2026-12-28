# Rush interest form

Use a blank, restricted copy for testing. Only rush chairs should have access to the production spreadsheet and its bound script. Check inherited folder permissions too. Never copy applicant data into a test, screenshot or issue.

1. In the copy, add a Website tab with four headers in row 1, in this order, Submission ID, Timestamp, Name, Email. Keep this tab separate from Google Form responses. Confirm the fields with the chairs before launch.
2. From the sheet, open Extensions > Apps Script and add Code.gs. In Project Settings, set script properties SHEET_ID to the copy's spreadsheet ID and RUSH_SCRIPT_SECRET to a random secret unique to the test. Web apps need an explicit sheet ID.
3. Have the owner deploy a web app that runs as the owner and accepts server requests without a Google login. The script checks the shared secret before using the sheet. Do not share the sheet publicly.
4. Set RUSH_SCRIPT_URL to the deployed /exec URL and RUSH_SCRIPT_SECRET to the matching value in the local environment. Keep both server-only. Restart the app.
5. Submit a synthetic name and an example.com email from /rush. Check the sheet for exactly one matching row. Repeat the same request with the same submission ID and verify the row count stays unchanged. Test a timeout and check that the form keeps the answers.
6. Before launch, confirm that the fallback Google Form accepts responses. Use separate production settings in Vercel and a chair-owned deployment. Keep production values out of previews. Disable the test deployment after verification.

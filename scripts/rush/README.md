# Rush interest form

## Test without a Google account

Run `node scripts/rush/placeholder.mjs` in one terminal. Start the site with `bun dev` in another terminal using these local environment values.

```dotenv
RUSH_SCRIPT_URL=http://127.0.0.1:43148/
RUSH_SCRIPT_SECRET=local-only
```

Open /rush and submit synthetic answers. The placeholder runs Code.gs with shuffled columns in memory and prints only the row count. Stop it to discard the rows. Never use these settings in production.

- Start the placeholder with `--delay` to delay the first reply after each write. The browser should retry once, confirm success and leave the row count unchanged on retry.
- Stop the placeholder before submitting to check that the answers survive both failures and the fallback stays available.

## Connect a private spreadsheet

Until both server values below are set, the Rush page button opens the official Google Form. They are read at build time, so redeploy after changing them.

Only rush chairs should have access to the production sheet and its bound script. Check inherited folder permissions too. For testing use a separate private blank sheet, synthetic answers and a separate secret.

1. Paste the following tab-separated line into A1 on a blank tab. The tab name and column order do not matter. Use each header once. Chairs can add their own columns, such as notes. Keep this tab separate from Google Form responses.

```text
Name (First & last)	Northeastern email	Phone Number	Major	Current Year at Northeastern
```

2. With that tab selected, open Extensions > Apps Script. Paste Code.gs and save it. If Google shows "Page Not Found", use a private window signed in to only the sheet owner's account.
3. Run setup and authorize it as the sheet owner. This records the spreadsheet and tab IDs, creates the RUSH_SCRIPT_SECRET script property (shown in Project Settings) and adds Submission ID and Timestamp columns for retry handling and tracking. Keep those columns with their rows.
4. Deploy a web app that runs as the owner and accepts requests without interactive sign-in. The script checks the shared secret before accessing the sheet. Keep the spreadsheet restricted.
5. Set RUSH_SCRIPT_URL to the deployed /exec URL and RUSH_SCRIPT_SECRET to the matching value on the server. Keep both out of client code, GitHub and untrusted previews.
6. Submit synthetic answers to the test deployment and check all columns. Confirm a retry with the same submission ID leaves one row. Before launch verify the Google Form in `src/lib/rush.ts` accepts responses. When its questions change, update the site form to match. Disable the test deployment after verification.

## Update an initialized web app

1. Open the existing response spreadsheet and choose Extensions > Apps Script. Replace the contents of Code.gs with the reviewed file and save. Skip setup. Leave RUSH_SCRIPT_SECRET, SHEET_ID and TAB_ID untouched.
2. Choose Deploy > Manage deployments. Select the active web app, note its current version for rollback, then choose Edit > Version > New version > Deploy. Keep the execution and access settings unchanged.
3. Confirm the /exec URL is unchanged. Updating the [existing deployment](https://developers.google.com/apps-script/concepts/deployments) needs no Vercel settings change or site redeploy. To roll back, edit that deployment and select the previous version.

## Protect applicant data

Set General access to Restricted. Give access only to current rush chairs, remove outgoing chairs and check parent folders and groups at each handoff. Editors can change the bound script and read its secret. Never publish the sheet or share a link publicly.

Prefer viewing responses in Sheets. The leading apostrophe protects the sheet, but a CSV can lose it. Spreadsheet apps may run answers starting with =, +, - or @ as formulas. If export is necessary, restrict the file like the sheet. Import every column as text with formula evaluation and automatic conversions disabled. Never double-click the CSV or rely on quotes for protection. Repeat the safe import on every reopen and delete copies when finished. See [OWASP CSV injection guidance](https://community.owasp.org/attacks/CSV_Injection).

## Limit public submissions

In Vercel Firewall, add a custom rule matching Request Path equal to /api/rush AND Request Method equal to POST. Choose Rate Limit, Fixed Window, keyed by IP. Start with Log at 100 requests per 60 seconds as a trial. Review [pricing](https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing) before publishing. Log alone blocks nothing.

Check peak event traffic before switching to Too Many Requests (429). Students can share a campus IP and one submission can make two requests. Adjust the threshold accordingly, publish and monitor legitimate retries. This [Vercel rule](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) cannot cover direct requests to the Apps Script URL. Keep the secret check in place.

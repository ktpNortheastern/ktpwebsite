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

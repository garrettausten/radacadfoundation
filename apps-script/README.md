# The scholarship application script

`Code.gs` receives applications from the Apply page. It saves the files in a private Google Drive folder, adds a row to a private Google Sheet, and emails Garrett a link.

## One-time setup (about 10 minutes)

Do this signed in to Garrett's Google account.

1. Go to [script.google.com](https://script.google.com/home) and click **New project**. Name it "Foundation applications."
2. Delete what's in the editor, paste in everything from `Code.gs`, and save.
3. In the menu at the top, choose **setup** and click **Run**. Approve the permissions it asks for.
4. Click **Deploy**, then **New deployment**. Choose the type **Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Click **Deploy**.
5. Copy the **Web app URL**. It ends in `/exec`. Paste it into `google_script_url` in `_config.yml`.
6. Send a test application with a made-up name. Check the Drive folder, the Sheet, and both emails.

"Anyone" lets families send an application. It does not let them see the folder or the Sheet. Share the folder only with the scholarship committee.

## Changing the script later

Edit it in the Apps Script editor. Then click **Deploy**, **Manage deployments**, edit the deployment, choose **New version**, and click **Deploy**. The address stays the same. Copy the change back into `Code.gs` here.

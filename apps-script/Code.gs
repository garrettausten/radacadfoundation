/**
 * RadAcad Foundation website: receives scholarship applications.
 * Each one gets its own folder in a private Google Drive folder, a row in a
 * private Google Sheet, and an email to Garrett with links. The files are not
 * attached to the email, because they can include income documents.
 *
 * Setup steps are in README.md. Never put this data in the GitHub repository.
 */
var CONFIG = {
  NOTIFY_TO: 'garrett.austen@tetontutors.org',
  REPLY_TO: 'garrett.austen@tetontutors.org',
  FROM_NAME: 'RadAcad Foundation',
  ROOT_FOLDER: 'RadAcad Foundation Scholarship Applications',
  MAX_FILES: 10,
  MAX_BYTES: 20 * 1024 * 1024
};
var HEADERS = ['Submitted', 'Scholarship', 'Student first', 'Student last', 'Student email',
  'Parent first', 'Parent last', 'Parent email', 'Newsletter', 'Folder', 'Status'];
var TYPES = {
  pdf: 'application/pdf', doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png'
};
var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Run once from the editor. It creates the folder and the sheet, and asks for permission. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('FOLDER_ID')) {
    props.setProperty('FOLDER_ID', DriveApp.createFolder(CONFIG.ROOT_FOLDER).getId());
  }
  var folder = DriveApp.getFolderById(props.getProperty('FOLDER_ID'));
  if (!props.getProperty('SHEET_ID')) {
    var ss = SpreadsheetApp.create('Scholarship applications');
    ss.getSheets()[0].appendRow(HEADERS);
    ss.getSheets()[0].setFrozenRows(1);
    DriveApp.getFileById(ss.getId()).moveTo(folder);
    props.setProperty('SHEET_ID', ss.getId());
  }
  Logger.log('Ready. Folder: ' + folder.getUrl() + ' Emails left today: ' + MailApp.getRemainingDailyQuota());
}

/** Open the web app address in a browser and you should see {"ok":true}. */
function doGet() { return json_({ ok: true, service: 'radacad-foundation-applications' }); }

function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.company) return json_({ ok: true }); // Spam bots fill in the hidden field.

    var parentEmail = clip_(d.parent_email);
    var files = Array.isArray(d.files) ? d.files : [];
    if (!d.student_first || !d.student_last || !d.parent_first || !d.parent_last || !EMAIL.test(parentEmail) ||
        ['Need-based', 'JHSC merit', 'Both'].indexOf(d.scholarship) < 0 || !files.length || files.length > CONFIG.MAX_FILES) {
      return json_({ ok: false, error: 'Missing required fields' });
    }

    // Check every file before saving any of them.
    var total = 0;
    var blobs = files.map(function (f) {
      var name = String(f.name || '').replace(/[\\\/:*?"<>|\x00-\x1f]/g, '_').slice(-120);
      var type = TYPES[(name.split('.').pop() || '').toLowerCase()];
      if (!type) throw new Error('File type not allowed');
      var bytes = Utilities.base64Decode(String(f.data || ''));
      total += bytes.length;
      if (!bytes.length || total > CONFIG.MAX_BYTES) throw new Error('File size not allowed');
      return Utilities.newBlob(bytes, type, name);
    });

    var props = PropertiesService.getScriptProperties();
    var now = new Date();
    var student = clip_(d.student_first) + ' ' + clip_(d.student_last);
    var stamp = Utilities.formatDate(now, 'America/Denver', 'yyyy-MM-dd HHmm');
    var folder = DriveApp.getFolderById(props.getProperty('FOLDER_ID')).createFolder(stamp + ' ' + student);
    blobs.forEach(function (b) { folder.createFile(b); });

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getSheets()[0].appendRow([
        now, cell_(d.scholarship), cell_(d.student_first), cell_(d.student_last), cell_(d.student_email),
        cell_(d.parent_first), cell_(d.parent_last), cell_(parentEmail), d.newsletter ? 'Yes' : 'No', folder.getUrl(), 'New'
      ]);
    } finally { lock.releaseLock(); }

    // The application is saved by now, so an email problem should not look like a failed upload.
    try {
      MailApp.sendEmail({
        to: CONFIG.NOTIFY_TO, replyTo: parentEmail, name: CONFIG.FROM_NAME,
        subject: 'New scholarship application: ' + student,
        body: 'Scholarship: ' + d.scholarship + '\nStudent: ' + student + '\nParent: ' + clip_(d.parent_first) + ' ' +
          clip_(d.parent_last) + ' (' + parentEmail + ')\nFiles: ' + blobs.length + '\n\nOpen the folder: ' + folder.getUrl() +
          '\n\nReply to this email to reach the family.'
      });
      MailApp.sendEmail({
        to: parentEmail, replyTo: CONFIG.REPLY_TO, name: CONFIG.FROM_NAME,
        subject: 'We have your scholarship application',
        body: 'Hi,\n\nThanks for applying for a RadAcad Foundation scholarship. We have your application, and we\'ll be in touch by email.\n\n' +
          'Let me know if you have any questions. You can reply to this email or call me at (307) 200-8928.\n\nThanks,\nGarrett'
      });
    } catch (mailErr) { console.error(mailErr); }
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'Server error' });
  }
}

function clip_(v) { return String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').trim().slice(0, 120); }
/** Keeps Google Sheets from treating a typed answer as a formula. */
function cell_(v) { v = clip_(v); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

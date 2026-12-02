
/**
 * SHAHNAZ KEYA PORTFOLIO BACKEND
 * Google Apps Script Web App

 * Features:
 * 1. Contact form -> Google Sheet
 * 2. Owner email notification
 * 3. Visitor auto reply
 * 4. Spam protection
 * 5. Email status tracking
 */

const SPREADSHEET_ID = '1U3*********************a6sM';

const CONTACT_SHEET = 'Messages';

const OWNER_EMAIL = 'abcd****@gmail.com'; //  The email address that will receive the messages. //

const SEND_AUTO_REPLY = true;

const TIMEZONE = 'Asia/Dhaka';




function authorizeEmail() {

  const sender = Session.getEffectiveUser().getEmail();

  Logger.log('Authorized sender: ' + sender);

  const quota = MailApp.getRemainingDailyQuota();

  Logger.log('Remaining quota: ' + quota);

  MailApp.sendEmail({
    to: OWNER_EMAIL,
    subject: 'Shahnaz Keya - Email Authorization Test',
    body:
      'Email permission successfully verified.\n\n' +
      'Sender: ' + sender + '\n' +
      'Receiver: ' + OWNER_EMAIL
  });

  Logger.log('Test email sent successfully.');
}

// ==================================================
// GET API
// ==================================================

function doGet() {

  return jsonResponse({
    success: true,
    status: 'online',
    message: 'Shahnaz Keya Portfolio API',
    timestamp: new Date().toISOString()
  });
}

// ==================================================
// POST CONTACT FORM
// ==================================================

function doPost(e) {

  try {

    const p = (e && e.parameter) || {};

    // Spam bot protection
    if (p.website) {
      return jsonResponse({
        success: true
      });
    }

    const data = {
      name: clean(p.name, 100),
      email: clean(p.email, 150),
      phone: clean(p.phone, 30),
      message: String(p.message || '').trim().slice(0, 3000)
    };

    // Required fields
    if (!data.name || !data.email || !data.message) {

      return jsonResponse({
        success: false,
        message: 'Name, email and message are required.'
      });
    }

    // Email validation
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(data.email)) {

      return jsonResponse({
        success: false,
        message: 'Invalid email address.'
      });
    }

    const timestamp = new Date();

    // Save to Google Sheet first
    const row = saveToSheet(data, timestamp);

    let ownerStatus = 'Email failed';
    let visitorStatus = 'Not sent';

    // Owner notification
    try {

      sendOwnerEmail(data, timestamp);

      ownerStatus = 'Emailed';

    } catch (err) {

      ownerStatus = 'Email failed: ' +
        String(err.message || err).slice(0, 250);

      Logger.log('OWNER EMAIL ERROR: ' + err.stack);
    }

    // Visitor confirmation
    if (SEND_AUTO_REPLY) {

      try {

        sendAutoReply(data);

        visitorStatus = 'Sent';

      } catch (err) {

        visitorStatus = 'Failed: ' +
          String(err.message || err).slice(0, 200);

        Logger.log('VISITOR EMAIL ERROR: ' + err.stack);
      }
    }

    // Update sheet status
    row.status.setValue(ownerStatus);
    row.visitorStatus.setValue(visitorStatus);

    SpreadsheetApp.flush();

    return jsonResponse({
      success: true,
      message: 'Your message has been received successfully.',
      emailStatus: ownerStatus,
      visitorEmailStatus: visitorStatus
    });

  } catch (err) {

    Logger.log('DOPOST ERROR: ' + err.stack);

    return jsonResponse({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
}

// ==================================================
// GOOGLE SHEET
// ==================================================

function saveToSheet(data, timestamp) {

  const lock = LockService.getScriptLock();

  lock.waitLock(20000);

  try {

    const sheet = getOrCreateSheet(CONTACT_SHEET);

    if (sheet.getLastRow() === 0) {

      sheet.appendRow([
        'Timestamp',
        'Name',
        'Email',
        'Phone',
        'Message',
        'Owner Email Status',
        'Visitor Email Status'
      ]);

      sheet.getRange(1, 1, 1, 7)
        .setFontWeight('bold')
        .setBackground('#0284c7')
        .setFontColor('#ffffff');

      sheet.setFrozenRows(1);

      [180, 150, 220, 130, 360, 250, 200]
        .forEach(function(width, index) {
          sheet.setColumnWidth(index + 1, width);
        });
    }


    
    if (sheet.getLastColumn() < 7) {
      sheet.getRange(1, 7).setValue('Visitor Email Status');
      sheet.getRange(1, 7)
        .setFontWeight('bold')
        .setBackground('#0284c7')
        .setFontColor('#ffffff');
    }

    const nextRow = sheet.getLastRow() + 1;

    sheet.getRange(nextRow, 1, 1, 7).setValues([[
      timestamp,
      safeCell(data.name),
      safeCell(data.email),
      safeCell(data.phone),
      safeCell(data.message),
      'New',
      'Pending'
    ]]);

    SpreadsheetApp.flush();

    return {
      status: sheet.getRange(nextRow, 6),
      visitorStatus: sheet.getRange(nextRow, 7)
    };

  } finally {

    lock.releaseLock();
  }
}

// ==================================================
// GET OR CREATE SHEET
// ==================================================

function getOrCreateSheet(name) {

  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  let sheet = ss.getSheetByName(name);

  if (!sheet) {
    sheet = ss.insertSheet(name);
  }

  return sheet;
}

// ==================================================
// SEND EMAIL TO OWNER
// ==================================================

function sendOwnerEmail(data, timestamp) {

  const time = Utilities.formatDate(
    timestamp,
    TIMEZONE,
    'dd MMM yyyy, hh:mm a'
  );

  const content =

    field('Name', escapeHtml(data.name)) +

    field(
      'Email',
      '<a href="mailto:' + escapeHtml(data.email) + '">' +
      escapeHtml(data.email) + '</a>'
    ) +

    field('Phone', escapeHtml(data.phone) || 'Not provided') +

    field(
      'Message',
      escapeHtml(data.message).replace(/\n/g, '<br>')
    ) +

    field('Received', time);

  MailApp.sendEmail({

    to: OWNER_EMAIL,

    replyTo: data.email,

    name: 'Shahnaz Keya Portfolio',

    subject: 'New Portfolio Message - ' + data.name,

    body:
      'New Contact Form Message\n\n' +
      'Name: ' + data.name + '\n' +
      'Email: ' + data.email + '\n' +
      'Phone: ' + data.phone + '\n\n' +
      'Message:\n' + data.message + '\n\n' +
      'Received: ' + time,

    htmlBody: emailLayout(
      'New Message from Your Website',
      content
    )
  });
}

// ==================================================
// VISITOR AUTO REPLY
// ==================================================

function sendAutoReply(data) {

  const content =

    '<p>Dear ' + escapeHtml(data.name) + ',</p>' +

    '<p>Thank you for contacting me. Your message has been received successfully.</p>' +

    '<p>I will get back to you as soon as possible.</p>' +

    '<p>Best regards,<br>' +
    '<b>Shahnaz Jasmeen Keya</b><br>' +
    'Lecturer in English<br>' +
    'RTM Al-Kabir Technical University</p>';

  MailApp.sendEmail({

    to: data.email,

    replyTo: OWNER_EMAIL,

    name: 'Shahnaz Keya',

    subject: 'Thank You for Contacting Shahnaz Keya',

    body:
      'Dear ' + data.name + ',\n\n' +
      'Thank you for contacting me. Your message has been received.\n\n' +
      'Best regards,\n' +
      'Shahnaz Jasmeen Keya',

    htmlBody: emailLayout(
      'Message Received Successfully',
      content
    )
  });
}

// ==================================================
// EMAIL TEMPLATE
// ==================================================

function emailLayout(title, content) {

  return (

    '<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#0f2438">' +

      '<div style="background:#0284c7;color:#ffffff;padding:20px;border-radius:12px 12px 0 0">' +

        '<h2 style="margin:0;font-size:20px">' +
          title +
        '</h2>' +

      '</div>' +

      '<div style="background:#f0f9ff;padding:20px;border:1px solid #dbeafe;border-radius:0 0 12px 12px;line-height:1.6">' +

        content +

      '</div>' +

    '</div>'
  );
}

// ==================================================
// EMAIL FIELD
// ==================================================

function field(label, value) {

  return (

    '<div style="margin-bottom:14px">' +

      '<div style="font-size:12px;font-weight:bold;color:#0284c7">' +
        label +
      '</div>' +

      '<div style="background:#ffffff;padding:10px 12px;border-radius:8px">' +
        value +
      '</div>' +

    '</div>'
  );
}

// ==================================================
// UTILITIES
// ==================================================

function clean(value, max) {

  return String(value || '')
    .replace(/[\r\n\t]/g, ' ')
    .trim()
    .slice(0, max);
}

// Google Sheet formula injection protection
function safeCell(value) {

  const text = String(value || '');

  return /^[=+\-@]/.test(text)
    ? "'" + text
    : text;
}

// HTML security
function escapeHtml(text) {

  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function jsonResponse(obj) {

  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


function testSetup() {

  const sheet = getOrCreateSheet(CONTACT_SHEET);

  Logger.log('Sheet ready: ' + sheet.getName());

  Logger.log(
    'Authorized Gmail: ' +
    Session.getEffectiveUser().getEmail()
  );

  Logger.log(
    'Remaining daily email quota: ' +
    MailApp.getRemainingDailyQuota()
  );

  Logger.log('Setup completed.');
}

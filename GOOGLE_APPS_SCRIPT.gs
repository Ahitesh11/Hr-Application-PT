/**
 * Google Apps Script for FMS Management System - V4
 * Fix: saveImageToDrive - setSharing alag try-catch mein (URL hamesha save hoga)
 * Added: recordLeaving action for Employee Joining sheet
 */

function getSs() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss) return ss;
    throw new Error("No active spreadsheet");
  } catch (e) {
    throw new Error("Spreadsheet not found. Ensure the script is bound to the sheet.");
  }
}

const IMAGE_FOLDER_ID = "1KPVwfYc-B7VL6HV7Jurscpm71cRHvwUq";

const SHEETS = {
  'Salary Fms': ['Month', 'Year', 'Employee ID', 'Name', 'Gross Salary', 'Total Days', 'Paid Days', 'Leave Taken', 'LWP', 'Deductions', 'Net Salary', 'Slip Generated Date', 'Status'],
  'Salary Increment': [
    'Timestamp', 'Unique No.', 'Employee Code', 'Employee Name', 'Designation', 'Date of Joining',
    'Joining Company Name', 'Joining Salary', 'Current Salary', 'Department', 'Last Increment Amount',
    'Last Increment Date', 'Hod', 'Planned', 'Actual', 'Delay', 'Hod Amount', 'Hod Feedback',
    'Planned2', 'Actual2', 'Delay2', 'Mgmt Amount', 'Mgmt Feedback',
    'Planned3', 'Actual3', 'Delay3', 'Date Of Increment', 'Current Salary', 'Increment Amount',
    'Next Increment (No. Of Month)', 'Note', 'Status', 'Status2', 'Status3'
  ],
  'Outside Attendance': [
    'Timestamp', 'Unique No.', 'Name Of Employee', 'Month', 'Year', 'Date', 'What', 'Time', 'Remark', 'Image', 'Planned', 'Actual', 'Delay', 'Status'
  ],
  'Joining': [
    'Timestamp', 'Employee ID Code', 'Name Of Employee', 'Father Name', 'Date Of Joining', 'Designation', 'Salary', 'Aadhar Frontside Photo', 'Current Address', 'Date Of Birth As Per Aadhar Card', 'Gender', 'Mobile No.', 'Family Mobile No.', 'Past Pf Id No. (If Any)', 'Current Bank A.C No.', 'Ifsc Code', 'Branch Name', 'Photo Of Front Bank Passbook', 'ESIC No (IF Any)', 'Qualication Photo', 'Payment Mode', 'Planned', 'Actual', 'Delay', 'Date Of Leaving', 'Reason Of Leaving'
  ]
};

// Helper to find the header row dynamically
function getHeaderInfo(sheet) {
  const data = sheet.getDataRange().getValues();
  const commonHeaders = ['timestamp', 'year', 'employee id', 'emp id', 'leave no', 'pm no'];
  for (let i = 0; i < data.length; i++) {
    if (data[i].some(cell => {
      const val = cell.toString().toLowerCase();
      return commonHeaders.some(h => val.includes(h));
    })) {
      return { index: i, headers: data[i] };
    }
  }
  return { index: 0, headers: data[0] };
}

function doGet(e) {
  return ContentService.createTextOutput("FMS API is running. Time: " + new Date().toLocaleString())
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  if (!e || !e.postData) {
    return createJsonResponse({ success: false, error: "No postData found" });
  }

  try {
    const request = JSON.parse(e.postData.contents);
    const action = request.action;
    let result = { success: false };

    const ss = getSs();

    switch (action) {
      case 'test':
        result = { success: true, message: "Connection Successful!", sheets: ss.getSheets().map(s => s.getName()) };
        break;
      case 'login':
        result = login(ss, request.employeeId, request.password);
        break;
      case 'getPunchMiss':
        result = getData(ss, 'Punch Miss Fms', request.employeeId);
        break;
      case 'submitPunchMiss':
        result = submitData(ss, 'Punch Miss Fms', request);
        break;
      case 'getLeaves':
        result = getData(ss, 'Leave Fms', request.employeeId);
        break;
      case 'submitLeave':
        result = submitData(ss, 'Leave Fms', request);
        break;
      case 'getHolidayWorking':
        result = getData(ss, 'Holiday Working Fms', request.employeeId);
        break;
      case 'submitHolidayWorking':
        result = submitData(ss, 'Holiday Working Fms', request);
        break;
      case 'getAttendance':
        result = getData(ss, 'Attendance', request.employeeId);
        break;
      case 'getSalaryRecords':
        result = getData(ss, 'Salary Paid Records', request.employeeId, request.employeeName);
        break;
      case 'getSalaryIncrements':
        result = getData(ss, 'Salary Increment', request.employeeId);
        break;
      case 'getEmployeeDetails':
        result = getData(ss, "User", request.employeeId);
        break;
      case 'getOutsideAttendance':
        result = getData(ss, 'Outside Attendance', request.employeeId);
        break;
      case 'submitOutsideAttendance':
        result = submitData(ss, 'Outside Attendance', request);
        break;
      case 'getJoining':
        result = getData(ss, 'Joining', request.employeeId);
        break;
      case 'submitJoining':
        result = submitData(ss, 'Joining', request);
        break;
      case 'recordLeaving':
        result = recordLeaving(ss, request.rowIndex, request.employeeIdCode, request.dateOfLeaving, request.reasonOfLeaving, request.planned);
        break;
      case 'submitSalaryIncrement':
        result = submitData(ss, 'Salary Increment', request);
        break;
      case 'updateStep':
        result = updateStep(ss, request.sheetName, request.rowId, request.step, request.actual, request.status, request.extraFields, request.rowIndex);
        break;
    }

    return createJsonResponse(result);
  } catch (err) {
    return createJsonResponse({ success: false, error: err.message });
  }
}

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function login(ss, employeeId, password) {
  const sheet = ss.getSheetByName('User');
  if (!sheet) return { success: false, error: "User sheet not found" };
  const { headers, index } = getHeaderInfo(sheet);
  const data = sheet.getDataRange().getDisplayValues();

  const empIdCol = headers.findIndex(h => h.toLowerCase().includes('employee id') || h.toLowerCase().includes('emp id'));
  const passCol = headers.findIndex(h => h.toLowerCase().includes('password'));

  for (let i = index + 1; i < data.length; i++) {
    if (data[i][empIdCol].toString() === employeeId.toString() && data[i][passCol].toString() === password.toString()) {
      const row = {};
      headers.forEach((h, idx) => {
        const key = camelize(h);
        row[key] = data[i][idx];
      });
      const hodCol = headers.findIndex(h => h.toLowerCase() === 'hod');
      const isActuallyAnHod = data.some((r, idx) => idx > index && r[hodCol] === employeeId.toString());
      let finalRole = row.role || "Staf";
      if (isActuallyAnHod && finalRole !== "Admin") {
        finalRole = "HOD";
      }

      return {
        success: true,
        user: {
          employeeId: data[i][empIdCol],
          name: row.name || "",
          designation: row.designation || "",
          companyName: row.companyName || "",
          role: finalRole,
          cl: parseFloat(row.cl) || 0,
          el: parseFloat(row.el) || 0,
          ml: parseFloat(row.ml) || 0,
          hod: row.hod || ""
        }
      };
    }
  }
  return { success: false, error: "Invalid credentials" };
}

function getData(ss, sheetName, employeeId, employeeName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];

  const { headers, index } = getHeaderInfo(sheet);
  const data = sheet.getDataRange().getDisplayValues();
  const results = [];

  let empIdIdx = headers.findIndex(h => {
    const val = h.toLowerCase();
    return val.includes('employee id') || val.includes('emp id') || val.includes('employee code') || val.includes('emp code');
  });

  // Sheets without an Employee ID column (e.g. Salary Paid Records) — filter by employee name instead
  const nameIdx = headers.findIndex(h => {
    const val = h.toString().toLowerCase();
    return val.includes('naam') || val.includes('employee name') || val.includes('name of employee');
  });
  const norm = v => v.toString().trim().toLowerCase().replace(/\s+/g, ' ');

  for (let i = index + 1; i < data.length; i++) {
    const row = {};
    let currentSalaryCount = 0;
    headers.forEach((header, idx) => {
      let key = camelize(header);
      if (header === "Current Salary" || header === "current salary") {
        currentSalaryCount++;
        if (currentSalaryCount === 2) key = "currentSalaryAfterIncrement";
      }
      row[key] = data[i][idx];
    });

    const matchesId = empIdIdx !== -1 && data[i][empIdIdx].toString() === (employeeId || '').toString();
    const matchesName = empIdIdx === -1 && nameIdx !== -1 && employeeName && norm(data[i][nameIdx]) === norm(employeeName);
    if (!employeeId || matchesId || matchesName) {
      row._row = i + 1;
      results.push(row);
    }
  }
  return results;
}

function submitData(ss, sheetName, payload) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return { success: false, error: "Sheet " + sheetName + " not found" };

  const { headers, index } = getHeaderInfo(sheet);
  const data = sheet.getDataRange().getValues();

  // ── Image: evidence photo (Punch Miss, Outside Attendance) ──
  if (payload.image && payload.image.startsWith("data:image")) {
    const fileName = (payload.name || "Upload") + "_" + new Date().getTime() + ".jpg";
    payload.image = saveImageToDrive(payload.image, fileName, IMAGE_FOLDER_ID);
  }

  // ── Image: medical certificate (Leave) ──
  if (payload.medicalCertificate && payload.medicalCertificate.startsWith("data:image")) {
    const fileName = "MedCert_" + (payload.nameOfEmployee || "User") + "_" + new Date().getTime() + ".jpg";
    const folderId = payload.folderId || IMAGE_FOLDER_ID;
    payload.medicalCertificate = saveImageToDrive(payload.medicalCertificate, fileName, folderId);
  }

  // ── Images: Joining documents (Aadhar, Bank Passbook, Qualification) ──
  // Note: 'qualicationPhoto' is camelize() of sheet header 'Qualication Photo' (typo in sheet)
  const joiningPhotoFields = [
    { key: 'aadharFrontsidePhoto',    label: 'Aadhar' },
    { key: 'photoOfFrontBankPassbook', label: 'BankPassbook' },
    { key: 'qualificationPhoto',       label: 'Qualification' },
    { key: 'qualicationPhoto',         label: 'Qualification' }
  ];
  joiningPhotoFields.forEach(({ key, label }) => {
    if (payload[key] && payload[key].startsWith("data:image")) {
      const fileName = label + "_" + (payload.nameOfEmployee || "User") + "_" + new Date().getTime() + ".jpg";
      const url = saveImageToDrive(payload[key], fileName, IMAGE_FOLDER_ID);
      payload[key] = url;
      // Keep both key variants in sync (sheet typo vs frontend key)
      payload['qualicationPhoto']    = (label === 'Qualification') ? url : payload['qualicationPhoto'];
      payload['qualificationPhoto']  = (label === 'Qualification') ? url : payload['qualificationPhoto'];
    }
  });

  // Find Unique No column index
  let idIdx = headers.findIndex(h => h.toLowerCase().includes('unique no') || h.toLowerCase().includes('uniqueno'));
  if (idIdx === -1) idIdx = headers.findIndex(h => h.toLowerCase().includes('no.'));

  // Sheets that should always append new rows instead of updating existing ones
  const appendOnlySheets = ['Outside Attendance', 'Punch Miss Fms', 'Leave Fms', 'Holiday Working Fms'];
  const isAppendOnly = appendOnlySheets.includes(sheetName);

  // Update existing row if Unique No matches (Skip for append-only forms)
  if (!isAppendOnly && idIdx !== -1 && payload.uniqueNo) {
    let uniqueNoIdx = headers.findIndex(h => h.toLowerCase().includes('no.'));
    for (let i = index + 1; i < data.length; i++) {
      if (data[i][uniqueNoIdx].toString() === payload.uniqueNo.toString()) {
        let currentSalaryCount = 0;
        headers.forEach((header, colIdx) => {
          let key = camelize(header);
          if (header === "Current Salary" || header === "current salary") {
            currentSalaryCount++;
            if (currentSalaryCount === 2) key = "currentSalaryAfterIncrement";
          }
          if (['planned', 'planned2', 'planned3'].includes(key)) return;
          if (payload[key] !== undefined) {
            sheet.getRange(i + 1, colIdx + 1).setValue(payload[key]);
          }
        });
        return { success: true, updated: true };
      }
    }
  }

  // Create new row
  const newRow = headers.map((header) => {
    const key = camelize(header);
    if (['planned', 'planned2', 'planned3'].includes(key)) return "";
    return payload[key] !== undefined ? payload[key] : "";
  });

  if (idIdx !== -1 && !newRow[idIdx]) {
    newRow[idIdx] = sheetName.split(' ')[0].toUpperCase() + "-" + (sheet.getLastRow() + 1);
  }

  // Find first empty row or append
  let targetRow = data.length + 1;
  for (let i = index + 1; i < data.length; i++) {
    if (data[i].every(cell => cell === "" || cell === null)) {
      targetRow = i + 1;
      break;
    }
  }

  sheet.getRange(targetRow, 1, 1, newRow.length).setValues([newRow]);
  return { success: true, added: true };
}

/**
 * Records employee leaving in the Joining sheet.
 * Sets: Date Of Leaving, Reason Of Leaving, Planned (timestamp)
 */
function recordLeaving(ss, rowIndex, employeeIdCode, dateOfLeaving, reasonOfLeaving, planned) {
  const sheet = ss.getSheetByName('Joining');
  if (!sheet) return { success: false, error: "Joining sheet not found" };

  const { headers, index } = getHeaderInfo(sheet);
  const data = sheet.getDataRange().getValues();

  const empIdIdx       = headers.findIndex(h => h.toLowerCase().includes('employee id code'));
  const leaveDateIdx   = headers.findIndex(h => h.toLowerCase().includes('date of leaving'));
  const leaveReasonIdx = headers.findIndex(h => h.toLowerCase().includes('reason of leaving'));
  const actualIdx      = headers.findIndex(h => camelize(h) === 'actual');
  // NOTE: plannedIdx is intentionally NOT written — Planned column has a sheet formula.

  if (empIdIdx === -1)     return { success: false, error: "Employee ID Code column not found in Joining sheet" };
  if (leaveDateIdx === -1) return { success: false, error: "Date Of Leaving column not found in Joining sheet" };

  const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");

  function applyLeaving(rowNum) {
    sheet.getRange(rowNum, leaveDateIdx + 1).setValue(dateOfLeaving);
    if (leaveReasonIdx !== -1) sheet.getRange(rowNum, leaveReasonIdx + 1).setValue(reasonOfLeaving);
    if (actualIdx !== -1)      sheet.getRange(rowNum, actualIdx + 1).setValue(now);
    // Planned is left untouched — sheet formula handles it automatically.
  }

  // Fast path using rowIndex
  if (rowIndex && rowIndex > 0 && rowIndex <= data.length) {
    const rIdx = rowIndex - 1;
    if (data[rIdx][empIdIdx] && data[rIdx][empIdIdx].toString().trim() === employeeIdCode.toString().trim()) {
      applyLeaving(rIdx + 1);
      return { success: true };
    }
  }

  // Fallback: search by employee ID code
  for (let i = index + 1; i < data.length; i++) {
    if (data[i][empIdIdx] && data[i][empIdIdx].toString().trim() === employeeIdCode.toString().trim()) {
      applyLeaving(i + 1);
      return { success: true };
    }
  }

  return { success: false, error: "Employee not found: " + employeeIdCode };
}

/**
 * ── KEY FIX ──
 * setSharing is in its own try-catch.
 * Even if domain admin blocks public sharing, the file URL is always returned.
 * Before: setSharing failure → outer catch → "Error: Access denied" saved to sheet instead of URL.
 * After:  setSharing failure → logged → execution continues → URL saved to sheet correctly.
 */
function saveImageToDrive(base64Data, fileName, folderId) {
  try {
    const splitData = base64Data.split("base64,");
    const contentType = splitData[0].split(":")[1].split(";")[0];
    const bytes = Utilities.base64Decode(splitData[1]);
    const blob = Utilities.newBlob(bytes, contentType, fileName);

    const folder = DriveApp.getFolderById(folderId || IMAGE_FOLDER_ID);
    const file = folder.createFile(blob);

    // Sharing may be blocked by Google Workspace domain policy.
    // Catch separately so URL is always returned regardless.
    try {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (shareErr) {
      Logger.log("setSharing blocked (domain policy): " + shareErr.message);
    }

    return file.getUrl();
  } catch (e) {
    Logger.log("saveImageToDrive error: " + e.message);
    return "Error: " + e.message;
  }
}

function updateStep(ss, sheetName, rowId, step, actual, customStatus, extraFields, rowIndex) {
  const sheet = ss.getSheetByName(sheetName);
  const { headers, index } = getHeaderInfo(sheet);
  const data = sheet.getDataRange().getValues();

  let idIdx = headers.findIndex(h => {
    const val = h.toLowerCase();
    return val.includes('no.') || val.includes(' no') || val.endsWith('no') || val.includes('unique no') || val.includes('uniqueno') || val.includes('employee id code');
  });

  if (idIdx === -1) return { success: false, error: "ID column not found" };

  let actualIdx = headers.findIndex(h => camelize(h) === 'actual' + step);
  if (actualIdx === -1) actualIdx = headers.findIndex(h => camelize(h) === 'actual');

  let statusIdx = headers.findIndex(h => camelize(h) === 'status' + step);
  if (statusIdx === -1) statusIdx = headers.findIndex(h => camelize(h) === 'status');

  // Fast path using rowIndex
  if (rowIndex && rowIndex > 0 && rowIndex <= data.length) {
    const rIdx = rowIndex - 1;
    if (data[rIdx][idIdx] && data[rIdx][idIdx].toString().trim() === rowId.toString().trim()) {
      applyUpdates(sheet, rIdx, actualIdx, statusIdx, actual, customStatus, step, extraFields, headers);
      return { success: true };
    }
  }

  // Fallback slow search
  for (let i = index + 1; i < data.length; i++) {
    if (data[i][idIdx] && data[i][idIdx].toString().trim() === rowId.toString().trim()) {
      applyUpdates(sheet, i, actualIdx, statusIdx, actual, customStatus, step, extraFields, headers);
      return { success: true };
    }
  }
  return { success: false, error: "Row not found" };
}

function applyUpdates(sheet, i, actualIdx, statusIdx, actual, customStatus, step, extraFields, headers) {
  if (actualIdx !== -1) sheet.getRange(i + 1, actualIdx + 1).setValue(actual);

  const defaultStatus = (step === 1) ? 'HOD Approved' : 'Work Done';
  const finalStatus = customStatus || defaultStatus;
  if (statusIdx !== -1) sheet.getRange(i + 1, statusIdx + 1).setValue(finalStatus);

  if (extraFields && typeof extraFields === 'object') {
    for (let key in extraFields) {
      const colIdx = headers.findIndex(h => camelize(h) === key);
      if (colIdx !== -1) {
        sheet.getRange(i + 1, colIdx + 1).setValue(extraFields[key]);
      }
    }
  }
}

function camelize(str) {
  return str.toLowerCase()
    .replace(/>=/g, 'ge')
    .replace(/<=/g, 'le')
    .replace(/</g, 'lt')
    .replace(/>/g, 'gt')
    .replace(/4-8/g, 'fourToEight')
    .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase())
    .replace(/[^a-zA-Z0-9]/g, '');
}

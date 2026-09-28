import { User, PunchMissFms, LeaveFms, HolidayWorkingFms, Attendance, SalaryRecord, SalaryIncrementFms, OutsideAttendance, JoiningFms } from "../types";

const GAS_URL = import.meta.env.VITE_GAS_WEB_APP_URL || "https://script.google.com/macros/s/AKfycbxUIOT5fVJpIhMWipjhlgsIQ_WNPylmDNOsg70GQe-RVrsFxP2i_RafvggTwW5btZPq/exec";

async function callGas(action: string, payload: any = {}) {
  if (!GAS_URL) {
    console.error("GAS_WEB_APP_URL is not set.");
    return null;
  }

  try {
    const response = await fetch(GAS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({ action, ...payload }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error calling GAS action ${action}:`, error);
    return null;
  }
}

const useMock = !GAS_URL || GAS_URL.includes("YOUR_SCRIPT_ID");

export const api = {
  login: async (employeeId: string, password: string): Promise<User | null> => {
    console.log(`Attempting login for ${employeeId} using ${useMock ? 'Mock' : 'Real GAS'}`);
    if (useMock) {
      if (employeeId === "PMMPL-7" && password === "PMMPL-7Rajkumar sahu") {
        return { employeeId, name: "Rajkumar sahu", designation: "Driver", companyName: "Pmmpl", role: "Admin", cl: 12, el: 22, ml: 6, hod: "" };
      }
      if (employeeId === "PMMPL-2" && password === "PMMPL-2Jitendra Singh") {
        return { employeeId, name: "Jitendra Singh", designation: "Plant Supervisor", companyName: "Pmmpl", role: "Staf", cl: 12, el: 22, ml: 6, hod: "" };
      }
      return null;
    }
    const res = await callGas("login", { employeeId, password });
    return res && res.success ? res.user : null;
  },

  getPunchMiss: async (employeeId?: string): Promise<PunchMissFms[]> => {
    if (useMock) return [];
    const res = await callGas("getPunchMiss", { employeeId });
    return Array.isArray(res) ? res : [];
  },

  submitPunchMiss: async (data: Partial<PunchMissFms>): Promise<boolean> => {
    if (useMock) return true;
    const res = await callGas("submitPunchMiss", data);
    return !!(res && res.success);
  },

  getLeaves: async (employeeId?: string): Promise<LeaveFms[]> => {
    if (useMock) return [];
    const res = await callGas("getLeaves", { employeeId });
    return Array.isArray(res) ? res : [];
  },

  submitLeave: async (data: Partial<LeaveFms>): Promise<boolean> => {
    if (useMock) return true;
    const res = await callGas("submitLeave", data);
    return !!(res && res.success);
  },

  getHolidayWorking: async (employeeId?: string): Promise<HolidayWorkingFms[]> => {
    if (useMock) return [];
    const res = await callGas("getHolidayWorking", { employeeId });
    return Array.isArray(res) ? res : [];
  },

  submitHolidayWorking: async (data: Partial<HolidayWorkingFms>): Promise<boolean> => {
    if (useMock) return true;
    const res = await callGas("submitHolidayWorking", data);
    return !!(res && res.success);
  },

  getAttendance: async (employeeId?: string): Promise<Attendance[]> => {
    if (useMock) return [];
    const res = await callGas("getAttendance", { employeeId });
    return Array.isArray(res) ? res : [];
  },

  getSalaryRecords: async (employeeId?: string, employeeName?: string): Promise<SalaryRecord[]> => {
    if (useMock) return [];
    const res = await callGas("getSalaryRecords", { employeeId, employeeName });
    return Array.isArray(res) ? res : [];
  },

  testConnection: async (): Promise<any> => {
    if (useMock) return { success: true, message: "Mock Connection Successful!", sheets: ["Mock Sheet"] };
    return callGas("test", {});
  },

  updateStep: async (sheetName: string, rowId: string, step: number, actual: string, status?: string, extraFields?: any, rowIndex?: number): Promise<boolean> => {
    if (useMock) return true;
    const res = await callGas("updateStep", { sheetName, rowId, step, actual, status, extraFields, rowIndex });
    return !!(res && res.success);
  },

  getSalaryIncrements: async (employeeId?: string): Promise<SalaryIncrementFms[]> => {
    if (useMock) return [];
    const res = await callGas("getSalaryIncrements", { employeeId });
    return Array.isArray(res) ? res : [];
  },

  getEmployeeById: async (employeeId: string): Promise<any[]> => {
    const res = await callGas("getEmployeeDetails", { employeeId });
    return Array.isArray(res) ? res : [];
  },

  getAllEmployees: async (): Promise<any[]> => {
    if (useMock) return [];
    const res = await callGas("getEmployeeDetails", {});
    return Array.isArray(res) ? res : [];
  },

  submitSalaryIncrement: async (data: Partial<SalaryIncrementFms>): Promise<boolean> => {
    if (useMock) return true;
    const res = await callGas("submitSalaryIncrement", data);
    return !!(res && res.success);
  },

  getOutsideAttendance: async (employeeId?: string): Promise<OutsideAttendance[]> => {
    if (useMock) return [];
    const res = await callGas("getOutsideAttendance", { employeeId });
    return Array.isArray(res) ? res : [];
  },

  submitOutsideAttendance: async (data: Partial<OutsideAttendance>): Promise<boolean> => {
    if (useMock) return true;
    const res = await callGas("submitOutsideAttendance", data);
    return !!(res && res.success);
  },

  getJoining: async (employeeId?: string): Promise<JoiningFms[]> => {
    if (useMock) return [];
    const res = await callGas("getJoining", { employeeId });
    return Array.isArray(res) ? res : [];
  },

  submitJoining: async (data: Partial<JoiningFms>): Promise<boolean> => {
    if (useMock) return true;
    const res = await callGas("submitJoining", data);
    return !!(res && res.success);
  },

  recordLeaving: async (rowIndex: number | undefined, employeeIdCode: string, dateOfLeaving: string, reasonOfLeaving: string): Promise<boolean> => {
    if (useMock) return true;
    const res = await callGas("recordLeaving", { rowIndex, employeeIdCode, dateOfLeaving, reasonOfLeaving });
    return !!(res && res.success);
  },

  sendTelegramMessage: async (text: string): Promise<boolean> => {
    const botToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN || "8639487102:AAEkSvy3PrnXfnJRlg-iSk-tr2Hs85Rg9HE";
    let chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID;
    
    if (!botToken) {
      console.warn("Telegram Bot Token is missing.");
      return false;
    }

    try {
      // If Chat ID is not provided in .env, attempt to fetch it dynamically
      if (!chatId) {
        const updatesRes = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates`);
        const updatesData = await updatesRes.json();
        
        if (updatesData.ok && updatesData.result.length > 0) {
          // Look at the latest update to find the chat ID
          const lastUpdate = updatesData.result[updatesData.result.length - 1];
          if (lastUpdate.message && lastUpdate.message.chat) {
            chatId = lastUpdate.message.chat.id;
          } else if (lastUpdate.my_chat_member && lastUpdate.my_chat_member.chat) {
            chatId = lastUpdate.my_chat_member.chat.id;
          }
        }
      }

      if (!chatId) {
        console.warn("Could not find a valid Chat ID. Make sure you have added the bot to the group and sent at least one message.");
        return false;
      }

      const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
          parse_mode: "Markdown"
        }),
      });
      return response.ok;
    } catch (error) {
      console.error("Failed to send Telegram message:", error);
      return false;
    }
  }
};



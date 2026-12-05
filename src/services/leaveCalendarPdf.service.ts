import { api } from "@/lib/axios";
import { extractPdfText } from "@/lib/pdfTextExtractor";
import { LeaveCalendarPdf } from "@/types/leaveCalendarPdf";

type LeaveCalendarPdfResponse = {
  success: boolean;
  message?: string;
  data: LeaveCalendarPdf | null;
};

type CalendarUploadResponse = {
  success: boolean;
  message?: string;
  data: {
    pdf: LeaveCalendarPdf;
    holidays: any[];
  };
};

export const uploadLeaveCalendarPdf = async (
  file: File,
  year: number
): Promise<LeaveCalendarPdf> => {
  // PDF.js runs in the browser only; extract the text here and send it with
  // the file so the server never has to load PDF.js in Node.
  const text = await extractPdfText(file);

  const formData = new FormData();
  formData.append("year", String(year));
  formData.append("text", text);
  formData.append("file", file);

  const response = await api.post<CalendarUploadResponse>(
    "/leave-calendar-pdf",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  );

  return response.data.data.pdf;
};

export const getLeaveCalendarPdf = async (
  year?: number
): Promise<LeaveCalendarPdf | null> => {
  const params = year ? { year } : undefined;
  const response = await api.get<{
    success: boolean;
    data: { pdf: LeaveCalendarPdf | null; holidays: any[] };
  }>("/leave-calendar-pdf", { params });
  return response.data.data.pdf;
};

export const deleteLeaveCalendarPdf = async (
  id: string
): Promise<LeaveCalendarPdf> => {
  const response = await api.delete<LeaveCalendarPdfResponse>(
    `/leave-calendar-pdf/${id}`
  );
  return response.data.data!;
};

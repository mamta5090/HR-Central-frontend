export type HolidayCategory = "NATIONAL" | "FESTIVAL" | "RESTRICTED" | "COMPANY";

export type Holiday = {
  id: string;
  title: string;
  date: string;
  category: HolidayCategory;
  isMandatory: boolean;
  description: string | null;
  year: number;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateHolidayPayload = {
  title: string;
  date: string;
  category?: string;
  isMandatory?: boolean;
  description?: string;
};

export type UpdateHolidayPayload = {
  title?: string;
  date?: string;
  category?: string;
  isMandatory?: boolean;
  description?: string;
};

export type CalendarData = {
  pdf: {
    id: string;
    fileName: string;
    fileUrl: string;
    fileKey: string;
    fileSize: number;
    mimeType: string;
    year: number;
    uploadedById: string;
    uploadedBy?: {
      id: string;
      name: string;
      email: string;
    };
    createdAt?: string;
    updatedAt?: string;
  } | null;
  holidays: Holiday[];
};

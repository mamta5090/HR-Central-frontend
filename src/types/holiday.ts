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
  category?: HolidayCategory;
  isMandatory?: boolean;
  description?: string;
};

export type UpdateHolidayPayload = Partial<CreateHolidayPayload>;

export type AdminCaseListItem = {
  id: number;
  slug: string;
  title: string;
  order: number;
  isPublished: boolean;
};

export type AdminCaseDetails = {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  year: number | null;
  role: string | null;
  tags: string[];
  isPublished: boolean;
};

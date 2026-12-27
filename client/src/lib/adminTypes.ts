import type { CaseBlock } from './types';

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
  shortName: string | null;
  shortDescription: string;
  year: number | null;
  role: string | null;
  tags: string[];
  isPublished: boolean;
  coverImage: string | null;
};

export type AdminCaseWithBlocks = AdminCaseDetails & { blocks: CaseBlock[] };

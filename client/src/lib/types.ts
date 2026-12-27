export type CaseListItem = {
  id: number;
  slug: string;
  title: string;
  shortName: string | null;
  shortDescription: string;
  coverImage: string | null;
  year: number | null;
  tags: string[];
};

export type CaseBlock =
  | { id: number; order: number; type: 'text'; data: { body: string } }
  | { id: number; order: number; type: 'heading'; data: { text: string } }
  | { id: number; order: number; type: 'quote'; data: { text: string; author?: string } }
  | { id: number; order: number; type: 'image'; data: { src: string; alt?: string } }
  | { id: number; order: number; type: 'gallery'; data: { images: { src: string; alt?: string }[] } }
  | { id: number; order: number; type: 'video'; data: { url: string; caption?: string } }
  | { id: number; order: number; type: 'section'; data: { title: string; body: string } };

export type CaseFull = CaseListItem & {
  role: string | null;
  blocks: CaseBlock[];
};

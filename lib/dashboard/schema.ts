import type { Role } from "./auth";

export type FieldType =
  | "text"
  | "textarea"
  | "markdown"
  | "number"
  | "money"
  | "percent"
  | "date"
  | "select"
  | "multiselect"
  | "tags"
  | "boolean"
  | "image"
  | "video"
  | "gallery"
  | "slug"
  | "email"
  | "phone"
  | "url"
  | "ref"
  | "repeater"
  | "file"
  | "upload"
  | "paragraphs";

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  options?: readonly string[];
  required?: boolean;
  help?: string;
  placeholder?: string;
  /** For "ref": which collection, and which field labels a record. */
  ref?: { collection: string; label: string; sub?: string; value?: string; filter?: (r: Record<string, unknown>) => boolean };
  /** For "repeater": the fields of each row. */
  fields?: FieldDef[];
  /** For "slug": the field it is generated from. */
  from?: string;
  half?: boolean;
  rows?: number;
  /** Grouping into editor tabs. */
  tab?: string;
  /** Hidden unless the predicate passes. */
  when?: (v: Record<string, unknown>) => boolean;
}

export type ColumnType = "text" | "badge" | "date" | "money" | "image" | "bool" | "ref" | "percent" | "tags" | "ago" | "video";

export interface ColumnDef {
  key: string;
  label: string;
  type?: ColumnType;
  ref?: { collection: string; label: string; value?: string };
  className?: string;
}

export type Section = "Overview" | "Inbox" | "Operations" | "People" | "Website" | "Academy" | "Digitals" | "Settings";

export interface CollectionDef {
  id: string;
  collection: string;
  section: Section;
  title: string;
  singular: string;
  description: string;
  icon: string;
  fields: FieldDef[];
  columns: ColumnDef[];
  titleField: string;
  subtitleField?: string;
  imageField?: string;
  publishable?: boolean;
  orderable?: boolean;
  /** Inbox lists are created by website visitors, not staff. */
  canCreate?: boolean;
  statusField?: string;
  statusOptions?: readonly string[];
  filters?: { key: string; label: string; options: readonly string[] }[];
  sort?: { key: string; dir: "asc" | "desc" };
  read: Role[];
  write: Role[];
  defaults?: Record<string, unknown>;
  search: string[];
  /** Public collections: the website is refreshed after every save. */
  live?: boolean;
  /** Link to view the record on the website. */
  publicPath?: (r: Record<string, unknown>) => string | null;
  /** Runs after a successful save in the record editor (e.g. notify an applicant, fill derived fields). */
  afterSave?: (args: { before: Record<string, unknown> | null; after: Record<string, unknown>; id: string }) => Promise<void> | void;
}

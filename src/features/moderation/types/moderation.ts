export type ReportReason =
  | "SPAM"
  | "HARASSMENT"
  | "HATE"
  | "SEXUAL"
  | "VIOLENCE"
  | "SELF_HARM"
  | "OTHER";

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "SPAM", label: "Spam" },
  { value: "HARASSMENT", label: "Harassment or bullying" },
  { value: "HATE", label: "Hate speech" },
  { value: "SEXUAL", label: "Sexual content" },
  { value: "VIOLENCE", label: "Violence" },
  { value: "SELF_HARM", label: "Self-harm" },
  { value: "OTHER", label: "Something else" },
];

export const REPORT_DETAILS_MAX = 500;

export type ReportTarget =
  | { kind: "post"; postId: string }
  | { kind: "comment"; commentId: string }
  | { kind: "user"; username: string };

export const REPORT_LABELS: Record<ReportTarget["kind"], string> = {
  post: "Report post",
  comment: "Report comment",
  user: "Report user",
};

export interface ReportPayload {
  reason: ReportReason;
  details?: string;
}

export interface BlockedUser {
  username: string;
  name: string;
  avatar_url: string | null;
  blocked_at: string;
}

export interface MailtoInput {
  to: string;
  cc: string;
  bcc: string;
  subject: string;
  body: string;
  linkText: string;
}

export interface ButtonStyleConfig {
  backgroundColor: string;
  textColor: string;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
  fontWeight: "500" | "600" | "700";
}

export const DEFAULT_BUTTON_STYLE: ButtonStyleConfig = {
  backgroundColor: "#111827",
  textColor: "#ffffff",
  borderRadius: 8,
  paddingX: 20,
  paddingY: 11,
  fontSize: 14,
  fontWeight: "600",
};

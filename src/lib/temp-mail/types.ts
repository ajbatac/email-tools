export interface TempAttachmentInfo {
  filename: string;
  contentType: string;
  sizeBytes: number;
  blocked: boolean;
  reason: string;
}

export interface ExtractedOtpCode {
  code: string;
  context: string;
}

export interface SanitizationStats {
  strippedScripts: number;
  strippedTrackers: number;
  blockedExternalImages: number;
  strippedDangerousAttrs: number;
  blockedAttachments: number;
}

export interface TempEmailMessage {
  id: string;
  from: string;
  to: string;
  subject: string;
  receivedAt: string;
  textBody: string;
  safeHtml: string;
  otpCodes: ExtractedOtpCode[];
  attachments: TempAttachmentInfo[];
  sanitization: SanitizationStats;
}

export interface TempInbox {
  id: string;
  localPart: string;
  domain: string;
  address: string;
  createdAt: string;
  expiresAt: string;
  messages: TempEmailMessage[];
}

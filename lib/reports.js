// Report reasons — shared by the report button, /api/reports and /admin/reports.
// Must match the check constraint on reports.reason.
export const REPORT_REASONS = {
  spam: 'Spam or advertising',
  scam: 'Scam, or asking to pay outside CollabLance',
  harassment: 'Harassment or abuse',
  inappropriate: 'Inappropriate content',
  fake: 'Fake profile, team or project',
  other: 'Something else',
}

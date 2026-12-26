
export function buildReportIssuePayload(opts?: any): any
export function buildReportIssueUrl(payload: any, repo?: string): string
export function validateCustomLocalePatch(patch: any): { valid: boolean; errors: string[] }
export function searchGlossaryAndKeys(query: string, opts?: any): { terms: any[]; keys: any[] }
export function computeUpdateBadge(inventory: any, installedDeps?: Record<string, string>): { count: number; drifted: any[] }
export function validateBackupBundle(bundle: any): { valid: boolean; errors: string[] }

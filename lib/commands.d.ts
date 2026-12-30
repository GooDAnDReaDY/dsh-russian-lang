export interface SlashAliasEntry {
  name: string;
  target: string;
  desc: string;
  hint?: string;
}

export interface SlashAliasesRegistration {
  aliases: SlashAliasEntry[];
  mode: 'client-composer-intercept';
  dispose(): void;
}

export declare const SLASH_ALIASES: SlashAliasEntry[];
export declare function rewriteRussianSlashCommand(line: string): string;
export declare function registerSlashAliases(ctx: Record<string, any>): SlashAliasesRegistration;

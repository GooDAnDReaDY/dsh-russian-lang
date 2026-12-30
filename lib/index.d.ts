import { Schema } from '@deepseek-ai/schemastery'

export declare const name: string
export declare const Config: Schema<any>
export declare function plainConfig(value: any): any
export declare function apply(ctx: any, config?: any): void
export declare function createSafeLocaleProxy<T extends Record<string, any>>(dict: T, fallback?: Record<string, any>): T
export declare function selectHttpEncoding(acceptEncodingHeader?: string | null): '' | 'br' | 'gzip'

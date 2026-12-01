import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

/**
 * Brochures live in the `brochures` MySQL table (Vercel's filesystem is
 * read-only at runtime, so they cannot be written into /public).
 *
 * There is no `lang` column on that table, so the language is encoded in the
 * filename. This keeps the existing CN row (`cn-jiipe.pdf`) valid and avoids
 * a schema migration on the production database.
 */
export const BROCHURE_FILES = {
    en: 'en-jiipe.pdf',
    cn: 'cn-jiipe.pdf',
} as const;

export type BrochureLang = keyof typeof BROCHURE_FILES;

export function isBrochureLang(v: string): v is BrochureLang {
    return v === 'en' || v === 'cn';
}

/** Resolve a filename (e.g. "cn-jiipe.pdf") back to its language, if known. */
export function langFromFilename(filename: string): BrochureLang | null {
    const entry = Object.entries(BROCHURE_FILES).find(([, f]) => f === filename);
    return entry ? (entry[0] as BrochureLang) : null;
}

export interface BrochureRow extends RowDataPacket {
    filename: string;
    mime_type: string;
    data: Buffer;
    updated_at: string;
}

export async function getBrochure(lang: BrochureLang): Promise<BrochureRow | null> {
    const [rows] = await pool.query<BrochureRow[]>(
        'SELECT filename, mime_type, data, updated_at FROM brochures WHERE filename = ? LIMIT 1',
        [BROCHURE_FILES[lang]]
    );
    return rows[0] ?? null;
}

/** Metadata only — avoids pulling the whole blob just to render the admin UI. */
export async function listBrochureMeta() {
    const [rows] = await pool.query<RowDataPacket[]>(
        'SELECT filename, mime_type, OCTET_LENGTH(data) AS bytes, updated_at FROM brochures WHERE filename IN (?, ?)',
        [BROCHURE_FILES.en, BROCHURE_FILES.cn]
    );
    const out: Record<BrochureLang, { bytes: number; updated_at: string } | null> = {
        en: null,
        cn: null,
    };
    for (const r of rows) {
        const lang = langFromFilename(r.filename as string);
        if (lang) out[lang] = { bytes: Number(r.bytes), updated_at: r.updated_at as string };
    }
    return out;
}

/**
 * Path file di /public dengan awalan basePath. Di GitHub Pages situs berada di
 * /<nama-repo>/ (NEXT_PUBLIC_BASE_PATH, diisi oleh workflow deploy), dan next/image
 * tidak menambahkan basePath sendiri. Lokal/dev: tanpa awalan.
 */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;

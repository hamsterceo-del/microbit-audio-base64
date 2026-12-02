// Base64 (RFC 4648) auf Buffern. Arbeitet ohne wachsende String-Verkettung.
namespace abrBase64 {
    const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

    export function encode(src: Buffer): string {
        const n = src.length;
        if (n == 0) return "";
        const out = control.createBuffer(Math.idiv(n + 2, 3) * 4);
        let o = 0;
        for (let i = 0; i < n; i += 3) {
            const a = src[i];
            const b = i + 1 < n ? src[i + 1] : 0;
            const c = i + 2 < n ? src[i + 2] : 0;
            const v = (a << 16) | (b << 8) | c;
            out[o++] = ABC.charCodeAt((v >> 18) & 63);
            out[o++] = ABC.charCodeAt((v >> 12) & 63);
            out[o++] = i + 1 < n ? ABC.charCodeAt((v >> 6) & 63) : 61; // '='
            out[o++] = i + 2 < n ? ABC.charCodeAt(v & 63) : 61;
        }
        return out.toString();
    }

    function value(c: number): number {
        if (c >= 65 && c <= 90) return c - 65;
        if (c >= 97 && c <= 122) return c - 71;
        if (c >= 48 && c <= 57) return c + 4;
        if (c == 43) return 62;
        if (c == 47) return 63;
        return -1;
    }

    function isSpace(c: number): boolean {
        return c == 32 || c == 9 || c == 10 || c == 13;
    }

    /** Liefert die Bytes oder null bei ungueltigem bzw. zu grossem Text. */
    export function decode(text: string, maxBytes: number): Buffer {
        // 1. Durchlauf: pruefen und Laenge bestimmen, ohne Speicher zu belegen
        let chars = 0;
        let pad = 0;
        for (let i = 0; i < text.length; i++) {
            const c = text.charCodeAt(i);
            if (isSpace(c)) continue;
            if (c == 61) pad++;
            else if (pad > 0 || value(c) < 0) return null;
            chars++;
        }
        if (chars % 4 != 0 || pad > 2) return null;
        const size = Math.idiv(chars, 4) * 3 - pad;
        if (size > maxBytes) return null;

        // 2. Durchlauf: dekodieren
        const out = control.createBuffer(size);
        let acc = 0;
        let bits = 0;
        let o = 0;
        for (let i = 0; i < text.length; i++) {
            const v = value(text.charCodeAt(i));
            if (v < 0) continue;
            acc = ((acc << 6) | v) & 0xffffff;
            bits += 6;
            if (bits >= 8) {
                bits -= 8;
                if (o < size) out[o++] = (acc >> bits) & 255;
            }
        }
        return out;
    }
}

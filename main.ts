/**
 * Base64 helper for 8-bit audio sample data.
 *
 * IMPORTANT:
 * This package encodes/decodes byte samples. It does not expose the private
 * recording buffer used by Microsoft's bundled audio-recording extension.
 */
//% color="#5B6DAA" weight=72 icon="\uf1ab" block="Audio Base64"
namespace audioBase64 {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

    let samples: number[] = [];
    let decoded: number[] = [];

    /**
     * Clear the sample list before building a new clip.
     */
    //% block="clear audio samples"
    //% group="Encode"
    export function clearSamples(): void {
        samples = [];
    }

    /**
     * Add one unsigned 8-bit PCM sample (0 to 255).
     */
    //% block="add audio sample $sample"
    //% sample.min=0 sample.max=255
    //% group="Encode"
    export function addSample(sample: number): void {
        samples.push(Math.max(0, Math.min(255, Math.floor(sample))));
    }

    /**
     * Return the collected 8-bit samples as Base64.
     */
    //% block="encode audio samples to Base64"
    //% group="Encode"
    export function encodeSamples(): string {
        let out = "";
        for (let i = 0; i < samples.length; i += 3) {
            const a = samples[i] & 255;
            const hasB = i + 1 < samples.length;
            const hasC = i + 2 < samples.length;
            const b = hasB ? samples[i + 1] & 255 : 0;
            const c = hasC ? samples[i + 2] & 255 : 0;

            out += alphabet.charAt((a >> 2) & 63);
            out += alphabet.charAt(((a & 3) << 4) | ((b >> 4) & 15));
            out += hasB ? alphabet.charAt(((b & 15) << 2) | ((c >> 6) & 3)) : "=";
            out += hasC ? alphabet.charAt(c & 63) : "=";
        }
        return out;
    }

    /**
     * Decode a Base64 string into 8-bit sample bytes.
     * Invalid characters and whitespace are ignored.
     */
    //% block="decode Base64 audio $data"
    //% data.shadow="text"
    //% group="Decode"
    export function decodeAudio(data: string): void {
        decoded = [];
        let buffer = 0;
        let bits = 0;
        for (let i = 0; i < data.length; i++) {
            const ch = data.charAt(i);
            if (ch == "=") break;
            if (ch == " " || ch == "\n" || ch == "\r" || ch == "\t") continue;
            const value = alphabet.indexOf(ch);
            if (value < 0) continue;
            buffer = (buffer << 6) | value;
            bits += 6;
            if (bits >= 8) {
                bits -= 8;
                decoded.push((buffer >> bits) & 255);
            }
        }
    }

    /**
     * Number of decoded bytes.
     */
    //% block="decoded audio byte count"
    //% group="Decode"
    export function decodedLength(): number {
        return decoded.length;
    }

    /**
     * Read one decoded byte by zero-based index. Returns 0 out of range.
     */
    //% block="decoded audio byte at index $index"
    //% index.min=0
    //% group="Decode"
    export function decodedByte(index: number): number {
        if (index < 0 || index >= decoded.length) return 0;
        return decoded[Math.floor(index)];
    }

    /**
     * Clear the decoded byte list.
     */
    //% block="clear decoded audio"
    //% group="Decode"
    export function clearDecoded(): void {
        decoded = [];
    }

    /**
     * Number of samples currently collected for encoding.
     */
    //% block="audio sample count"
    //% group="Encode"
    export function sampleCount(): number {
        return samples.length;
    }
}

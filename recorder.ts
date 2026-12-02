enum AbrSampleRate {
    //% block="8000 Hz"
    Hz8000 = 8000,
    //% block="11025 Hz"
    Hz11025 = 11025
}

/**
 * Echte Audio-Aufnahme (8 Bit PCM) mit dem Mikrofon des micro:bit V2.
 */
//% weight=80 color="#7b3fb5" icon="" block="Audio Base64"
//% groups='["Aufnahme", "Einstellungen", "Base64", "Daten"]'
namespace audioBase64 {
    const MAX_SAMPLES = 22050;   // Aufnahmepuffer
    const MAX_ENCODE = 12000;    // Grenze fuer "ganze Aufnahme als ein Text"
    const MAX_DECODE = 12000;

    let rate = 8000;
    let durationMs = 1000;
    let decoded: Buffer = null;
    let ok = true;

    function wantedSamples(): number {
        return Math.min(MAX_SAMPLES, Math.idiv(rate * durationMs, 1000));
    }

    function waitForSound(samples: number, hz: number): void {
        basic.pause(Math.idiv(samples * 1000, hz) + 50);
    }

    /**
     * Spielt die Aufnahme über den Lautsprecher ab und wartet bis zum Ende.
     */
    //% blockId=abr_play block="Aufnahme anhören"
    //% group="Aufnahme" weight=75
    export function playRecording(): void {
        ok = abrNative.play();
        if (ok) waitForSound(abrNative.count(), abrNative.actualRate());
    }

    /**
     * Spielt die dekodierten Base64-Daten ab.
     */
    //% blockId=abr_playdecoded block="dekodierte Daten anhören"
    //% group="Base64" weight=65
    export function playDecoded(): void {
        const hz = abrNative.actualRate() || rate;
        ok = decoded != null && abrNative.playBuffer(decoded, hz);
        if (ok) waitForSound(decoded.length, hz);
    }

    /**
     * Startet die Aufnahme im Hintergrund. Sie endet nach der eingestellten Dauer.
     */
    //% blockId=abr_start block="Aufnahme starten"
    //% group="Aufnahme" weight=100
    export function startRecording(): void {
        ok = abrNative.start(rate, wantedSamples());
    }

    /**
     * Nimmt auf und wartet, bis die Aufnahme fertig ist.
     */
    //% blockId=abr_record block="aufnehmen und warten"
    //% group="Aufnahme" weight=90
    export function recordAndWait(): void {
        startRecording();
        const limit = control.millis() + durationMs + 1500;
        while (abrNative.isRecording() && control.millis() < limit) basic.pause(10);
        // Zeitlimit erreicht: Mikrofon hat zu wenig geliefert
        if (abrNative.isRecording()) {
            abrNative.stop();
            ok = false;
        }
    }

    //% blockId=abr_stop block="Aufnahme stoppen"
    //% group="Aufnahme" weight=80
    export function stopRecording(): void {
        abrNative.stop();
    }

    //% blockId=abr_clear block="Aufnahme löschen"
    //% group="Aufnahme" weight=70
    export function clearRecording(): void {
        abrNative.erase();
    }

    //% blockId=abr_isrec block="nimmt gerade auf"
    //% group="Aufnahme" weight=60
    export function isRecording(): boolean {
        return abrNative.isRecording();
    }

    //% blockId=abr_rate block="setze Sample-Rate auf %value"
    //% group="Einstellungen" weight=100
    export function setSampleRate(value: AbrSampleRate): void {
        rate = value;
    }

    /**
     * Maximal 2750 ms bei 8000 Hz bzw. 2000 ms bei 11025 Hz (22050 Samples).
     */
    //% blockId=abr_duration block="setze Aufnahmedauer auf %ms ms"
    //% ms.min=100 ms.max=2750 ms.defl=1000
    //% group="Einstellungen" weight=90
    export function setDuration(ms: number): void {
        durationMs = Math.constrain(ms | 0, 100, 10000);
    }

    /**
     * Von der Hardware wirklich verwendete Rate (gültig nach einer Aufnahme).
     */
    //% blockId=abr_actualrate block="tatsächliche Sample-Rate (Hz)"
    //% group="Einstellungen" weight=80
    export function actualSampleRate(): number {
        return abrNative.actualRate();
    }

    /**
     * Ganze Aufnahme als ein Text. Leer, wenn mehr als 12000 Samples vorliegen
     * (dann die Blöcke "Base64-Teil" oder "sende seriell" benutzen).
     */
    //% blockId=abr_encode block="Aufnahme als Base64"
    //% group="Base64" weight=100
    export function encodeRecording(): string {
        const n = abrNative.count();
        ok = !abrNative.isRecording() && n <= MAX_ENCODE;
        if (!ok) return "";
        return abrBase64.encode(abrNative.read(0, n));
    }

    /**
     * Base64 eines Ausschnitts. Teile mit durch 3 teilbarer Größe lassen sich aneinanderhängen.
     */
    //% blockId=abr_chunk block="Base64-Teil ab Sample %start Anzahl %length"
    //% start.min=0 length.defl=60 length.min=3 length.max=3000
    //% group="Base64" weight=90
    export function encodeChunk(start: number, length: number): string {
        return abrBase64.encode(abrNative.read(start | 0, Math.constrain(length | 0, 0, 3000)));
    }

    /**
     * Sendet die ganze Aufnahme zeilenweise als Base64 über USB. Braucht kaum RAM.
     */
    //% blockId=abr_serial block="sende Aufnahme seriell als Base64"
    //% group="Base64" weight=80
    export function sendSerial(): void {
        if (abrNative.isRecording()) {
            ok = false;
            return;
        }
        const n = abrNative.count();
        serial.writeLine("BEGIN " + abrNative.actualRate() + " " + n);
        for (let i = 0; i < n; i += 48) {
            serial.writeLine(abrBase64.encode(abrNative.read(i, 48)));
        }
        serial.writeLine("END");
        ok = true;
    }

    /**
     * Dekodiert Base64 in den Datenspeicher (höchstens 12000 Bytes).
     */
    //% blockId=abr_decode block="dekodiere Base64 %text"
    //% group="Base64" weight=70
    export function decode(text: string): void {
        decoded = null; // alten Puffer zuerst freigeben
        decoded = abrBase64.decode(text, MAX_DECODE);
        ok = decoded != null;
    }

    //% blockId=abr_textlen block="Länge von Base64-Text %text"
    //% group="Base64" weight=60
    export function base64Length(text: string): number {
        return text.length;
    }

    //% blockId=abr_ok block="letzte Aktion erfolgreich"
    //% group="Base64" weight=50
    export function lastActionOk(): boolean {
        return ok;
    }

    //% blockId=abr_count block="Anzahl aufgenommener Samples"
    //% group="Daten" weight=100
    export function sampleCount(): number {
        return abrNative.count();
    }

    /**
     * Sample von -128 bis 127. Ungültiger Index ergibt 0.
     */
    //% blockId=abr_sample block="aufgenommenes Sample Nr. %index"
    //% group="Daten" weight=90
    export function sample(index: number): number {
        const b = abrNative.read(index | 0, 1);
        return b.length ? b.getNumber(NumberFormat.Int8LE, 0) : 0;
    }

    //% blockId=abr_dcount block="Anzahl dekodierter Bytes"
    //% group="Daten" weight=80
    export function decodedCount(): number {
        return decoded ? decoded.length : 0;
    }

    /**
     * Dekodiertes Byte als Audio-Sample (-128 bis 127). Ungültiger Index ergibt 0.
     */
    //% blockId=abr_dsample block="dekodiertes Sample Nr. %index"
    //% group="Daten" weight=70
    export function decodedSample(index: number): number {
        index = index | 0;
        if (!decoded || index < 0 || index >= decoded.length) return 0;
        return decoded.getNumber(NumberFormat.Int8LE, index);
    }

    //% blockId=abr_dclear block="dekodierte Daten löschen"
    //% group="Daten" weight=60
    export function clearDecoded(): void {
        decoded = null;
    }
}

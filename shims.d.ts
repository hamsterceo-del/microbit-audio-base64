// Auto-generated. Do not edit.
declare namespace abrNative {

    /** Startet eine Aufnahme mit maximal `samples` Samples. */
    //% shim=abrNative::start
    function start(sampleRate: int32, samples: int32): boolean;

    //% shim=abrNative::stop
    function stop(): void;

    //% shim=abrNative::erase
    function erase(): void;

    //% shim=abrNative::isRecording
    function isRecording(): boolean;

    //% shim=abrNative::count
    function count(): int32;

    /** Tatsaechliche Rate des ADC (ganzzahlige Mikrosekunden-Periode). */
    //% shim=abrNative::actualRate
    function actualRate(): int32;

    /** Kopiert einen Ausschnitt der Aufnahme in einen MakeCode-Buffer. */
    //% shim=abrNative::read
    function read(offset: int32, length: int32): Buffer;

    /** Spielt die Aufnahme ueber den Lautsprecher ab. */
    //% shim=abrNative::play
    function play(): boolean;

    /** Spielt 8-Bit-Samples (signed) aus einem Buffer ab. */
    //% shim=abrNative::playBuffer
    function playBuffer(data: Buffer, sampleRate: int32): boolean;
}

// Auto-generated. Do not edit. Really.

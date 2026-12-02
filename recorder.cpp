// Native Aufnahmekomponente: liest rohe PCM-Bloecke aus der CODAL-Audiopipeline.
// Mikrofon -> NRF52 ADC -> StreamNormalizer (8 Bit signed) -> StreamSplitter -> RawRecorder
#include "pxt.h"
#include "MicroBit.h"

using namespace pxt;

namespace abrNative {

#if MICROBIT_CODAL

// Obergrenze fuer den Aufnahmepuffer (1 Byte pro Sample).
static const int MAX_SAMPLES = 22050;

class RawRecorder : public DataSink {
  public:
    SplitterChannel *source;
    ManagedBuffer data;        // fest vorab reserviert, waechst nie
    volatile int count;        // bereits geschriebene Samples
    volatile bool active;

    RawRecorder(SplitterChannel *s) : source(s), count(0), active(false) {
        source->connect(*this);
    }

    // Wird von der Pipeline aufgerufen, sobald ein neuer Block bereitliegt.
    virtual int pullRequest() {
        // Immer abholen, auch im Leerlauf, damit der Datenstrom nicht haengt.
        ManagedBuffer in = source->pull();
        if (!active)
            return DEVICE_OK;

        int n = min((int)in.length(), (int)data.length() - count);
        if (n > 0) {
            memcpy(data.getBytes() + count, in.getBytes(), n);
            count += n;
        }
        if (count >= (int)data.length())
            finish();
        return DEVICE_OK;
    }

    void finish() {
        if (active) {
            active = false;
            source->dataWanted(DATASTREAM_DONT_CARE);
        }
    }
};

static RawRecorder *rec = NULL;

static bool init() {
    if (rec == NULL) {
        MicroBitAudio::requestActivation();
        SplitterChannel *c = uBit.audio.splitter->createChannel();
        if (c == NULL)
            return false; // alle Splitter-Kanaele belegt
        rec = new RawRecorder(c);
    }
    return true;
}

#endif

/** Startet eine Aufnahme mit maximal `samples` Samples. */
//%
bool start(int sampleRate, int samples) {
#if MICROBIT_CODAL
    if (!init() || samples < 1)
        return false;
    rec->finish();
    samples = min(samples, MAX_SAMPLES);
    rec->count = 0;
    rec->data = ManagedBuffer();        // alten Puffer zuerst freigeben
    rec->data = ManagedBuffer(samples);
    if ((int)rec->data.length() != samples)
        return false;
    uBit.audio.mic->setSampleRate(sampleRate);
    rec->active = true;
    rec->source->dataWanted(DATASTREAM_WANTED);
    return true;
#else
    return false;
#endif
}

//%
void stop() {
#if MICROBIT_CODAL
    if (rec)
        rec->finish();
#endif
}

//%
void erase() {
#if MICROBIT_CODAL
    if (rec) {
        rec->finish();
        rec->count = 0;
        rec->data = ManagedBuffer();
    }
#endif
}

//%
bool isRecording() {
#if MICROBIT_CODAL
    return rec != NULL && rec->active;
#else
    return false;
#endif
}

//%
int count() {
#if MICROBIT_CODAL
    return rec ? rec->count : 0;
#else
    return 0;
#endif
}

/** Tatsaechliche Rate des ADC (ganzzahlige Mikrosekunden-Periode). */
//%
int actualRate() {
#if MICROBIT_CODAL
    return rec ? (int)rec->source->getSampleRate() : 0;
#else
    return 0;
#endif
}

/** Kopiert einen Ausschnitt der Aufnahme in einen MakeCode-Buffer. */
//%
Buffer read(int offset, int length) {
#if MICROBIT_CODAL
    int total = rec ? rec->count : 0;
    if (offset >= 0 && offset < total && length > 0) {
        length = min(length, total - offset);
        return mkBuffer(rec->data.getBytes() + offset, length);
    }
#endif
    return mkBuffer(NULL, 0);
}

} // namespace abrNative

# Microbit Audio Base64 Recorder

MakeCode-Extension für den **BBC micro:bit V2**: Audio über das eingebaute Mikrofon aufnehmen,
einzelne Samples lesen, als Base64 kodieren und wieder dekodieren.

## Rohes Audio oder nur Lautstärke?

**Echte Audio-Samples (Wellenform), keine Lautstärkepegel.** Format: PCM, mono, 8 Bit mit Vorzeichen.

"Roh" mit Einschränkung: Die Samples kommen nicht unbearbeitet aus dem ADC, sondern nach dem
CODAL-`StreamNormalizer` (Gleichanteil entfernt, Verstärkung, Reduktion auf 8 Bit).

Reines TypeScript kommt an diese Daten nicht heran. Deshalb enthält die Extension C++ (`recorder.cpp`),
das sich als eigener Empfänger an `uBit.audio.splitter` hängt. Ein eigener Target-Build oder Änderungen
an CODAL sind nicht nötig; MakeCode übersetzt das C++ beim Herunterladen über seinen Compile-Dienst.
Microsofts Erweiterung "audio-recording" kann aufnehmen und abspielen, gibt die Samples aber nicht an Blöcke weiter.

## Teststand

- Base64-Logik: am PC gegen die Referenz von Node.js getestet.
- C++: gegen die CODAL-Quellen gelesen (micro:bit-Target mit codal-microbit-v2 v0.3.5).
- **Noch nicht** mit dem MakeCode-Compile-Dienst gebaut und **nicht** auf echter Hardware getestet.
  Bitte zuerst `test.ts` ausprobieren (siehe unten).

## Installation

MakeCode kann eine Extension **nicht direkt aus einer ZIP-Datei** laden. Der Weg führt über GitHub:

1. ZIP entpacken.
2. Auf github.com ein neues **öffentliches** Repository anlegen, z. B. `microbit-audio-base64-recorder`.
3. "uploading an existing file" wählen und den **Inhalt** des Ordners hochladen
   (`pxt.json` muss im Hauptverzeichnis liegen). Commit.
4. Auf https://makecode.microbit.org ein neues Projekt anlegen.
5. Zahnrad / "Erweiterungen" öffnen, die Repository-URL ins Suchfeld einfügen und die Extension wählen.
6. Die Kategorie **Audio Base64** erscheint. Auf einen V2 herunterladen.

Der Simulator unterstützt die Aufnahme nicht, und der micro:bit V1 wird nicht unterstützt.

## Hardware-Test

Den Inhalt von `test.ts` im neuen Projekt in die JavaScript-Ansicht kopieren und flashen.
Taste A: ins Mikrofon sprechen; Haken = Aufnahme und Base64-Rundlauf stimmen überein.
Der Haken beweist nicht die Tonqualität: dafür Taste B und die WAV-Datei anhören.

## Blöcke

| Gruppe | Blöcke |
|---|---|
| Aufnahme | starten, aufnehmen und warten, stoppen, löschen, nimmt gerade auf |
| Einstellungen | Sample-Rate, Aufnahmedauer, tatsächliche Sample-Rate |
| Base64 | Aufnahme als Base64, Base64-Teil, seriell senden, dekodieren, Textlänge, letzte Aktion erfolgreich |
| Daten | Anzahl Samples, Sample lesen, Anzahl dekodierter Bytes, dekodiertes Sample, dekodierte Daten löschen |

## Beispiel

```blocks
audioBase64.setSampleRate(AbrSampleRate.Hz8000)
audioBase64.setDuration(1000)
input.onButtonPressed(Button.A, function () {
    audioBase64.recordAndWait()
    let text = audioBase64.encodeRecording()
    audioBase64.decode(text)
    basic.showNumber(audioBase64.decodedCount())
})
```

## Speichergrenzen

| | Grenze |
|---|---|
| Aufnahme | 22050 Samples (ca. 2,75 s bei 8000 Hz, ca. 2 s bei 11025 Hz); längere Dauer wird gekürzt |
| Base64 als ein Text | 12000 Samples (= 16000 Zeichen), sonst leerer Text |
| Dekodieren | 12000 Bytes |
| Serielles Senden | ganze Aufnahme, in kleinen Zeilen |

Base64 braucht rund 33 % mehr Platz, und während der Umwandlung liegen Aufnahme, Zwischenpuffer und
Text gleichzeitig im RAM. Die Grenzen sind vorsichtig geschätzt, nicht auf Hardware vermessen. Bei
Absturz mit Fehler 020 (Speicher voll) Dauer verkürzen. Große Texte nicht mehrfach speichern.

## Weitere Hinweise

- Die ADC-Periode ist ganzzahlig in Mikrosekunden: 8000 Hz passt genau, 11025 Hz wird zu etwa 11111 Hz.
  Für die Wiedergabe den Block "tatsächliche Sample-Rate" verwenden.
- Die Sample-Rate des Mikrofons gilt für das ganze Gerät. Nicht gleichzeitig mit anderen Aufnahme-Erweiterungen nutzen.
- Direkt nach dem Einschalten des Mikrofons kann der Anfang still oder verzerrt sein.

## Als WAV am PC anhören

Taste B (Test) bzw. Block "sende Aufnahme seriell", die Ausgabe (115200 Baud) mit einem seriellen
Terminal in `log.txt` speichern, dann:

    python3 tools/base64_to_wav.py log.txt aufnahme.wav

## Lizenz

MIT

* for PXT/microbit

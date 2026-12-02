// Hardware-Test: A = aufnehmen und pruefen, B = per USB senden
audioBase64.setSampleRate(AbrSampleRate.Hz8000)
audioBase64.setDuration(1000)

input.onButtonPressed(Button.A, function () {
    basic.showIcon(IconNames.SmallHeart)
    audioBase64.recordAndWait()
    const n = audioBase64.sampleCount()
    audioBase64.decode(audioBase64.encodeRecording())
    let same = audioBase64.lastActionOk() && n > 0 && audioBase64.decodedCount() == n
    for (let i = 0; same && i < n; i++) {
        same = audioBase64.sample(i) == audioBase64.decodedSample(i)
    }
    basic.showIcon(same ? IconNames.Yes : IconNames.No)
    audioBase64.playRecording()
    audioBase64.playDecoded()
})

input.onButtonPressed(Button.B, function () {
    audioBase64.sendSerial()
})

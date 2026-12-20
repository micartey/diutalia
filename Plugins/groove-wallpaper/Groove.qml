import QtQuick

ShaderEffect {
  id: groove

  property real speed: 1
  property real brightness: 1
  property real zoom: 1
  property real phase: 0
  readonly property real aspect: width / Math.max(1, height)

  fragmentShader: Qt.resolvedUrl("shaders/groove.frag.qsb")

  Timer {
    interval: 33
    repeat: true
    running: groove.visible && groove.speed > 0
    property real previous: 0
    onRunningChanged: previous = Date.now()
    onTriggered: {
      const now = Date.now();
      const elapsed = Math.max(0, Math.min(100, now - previous));
      previous = now;
      // One seamless three-minute cycle. Keep the shader's float clock bounded.
      groove.phase = (groove.phase + elapsed * groove.speed / 180000) % 1;
    }
  }
}

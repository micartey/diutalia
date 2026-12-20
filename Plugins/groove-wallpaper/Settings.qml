import QtQuick
import QtQuick.Layouts
import qs.Commons
import qs.Widgets

ColumnLayout {
  id: root

  property var pluginApi: null
  readonly property var cfg: pluginApi?.pluginSettings || ({})
  readonly property var defaults: pluginApi?.manifest?.metadata?.defaultSettings || ({})
  property real editSpeed: cfg.speed ?? defaults.speed ?? 1
  property real editBrightness: cfg.brightness ?? defaults.brightness ?? 1
  property real editZoom: cfg.zoom ?? defaults.zoom ?? 1

  spacing: Style.marginL

  Groove {
    Layout.fillWidth: true
    // Keep the preview independent of the popup's scrollbar and available width.
    implicitWidth: 320 * Style.uiScaleRatio
    implicitHeight: 180 * Style.uiScaleRatio
    speed: root.editSpeed
    brightness: root.editBrightness
    zoom: root.editZoom
  }

  NValueSlider {
    Layout.fillWidth: true
    label: pluginApi?.tr("settings.speed.label")
    description: pluginApi?.tr("settings.speed.description")
    from: 0
    to: 3
    stepSize: 0.1
    value: root.editSpeed
    text: root.editSpeed.toFixed(1) + "×"
    onMoved: value => root.editSpeed = value
  }

  NValueSlider {
    Layout.fillWidth: true
    label: pluginApi?.tr("settings.brightness.label")
    from: 0.1
    to: 1.5
    stepSize: 0.05
    value: root.editBrightness
    text: Math.round(root.editBrightness * 100) + "%"
    onMoved: value => root.editBrightness = value
  }

  NValueSlider {
    Layout.fillWidth: true
    label: pluginApi?.tr("settings.zoom.label")
    from: 0.7
    to: 2
    stepSize: 0.05
    value: root.editZoom
    text: root.editZoom.toFixed(2) + "×"
    onMoved: value => root.editZoom = value
  }

  function saveSettings() {
    if (!pluginApi)
      return;
    pluginApi.pluginSettings.speed = editSpeed;
    pluginApi.pluginSettings.brightness = editBrightness;
    pluginApi.pluginSettings.zoom = editZoom;
    pluginApi.saveSettings();
  }
}

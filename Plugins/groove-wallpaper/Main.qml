import QtQuick
import qs.Commons
import qs.Services.Power
import qs.Services.UI

Item {
  id: plugin

  property var pluginApi: null
  readonly property var cfg: pluginApi?.pluginSettings || ({})
  readonly property var defaults: pluginApi?.manifest?.metadata?.defaultSettings || ({})
  readonly property bool paused: PowerProfileService.diutaliaPerformanceMode || !!PanelService.lockScreen?.active

  Component.onCompleted: WallpaperService.pluginWallpaper = wallpaper
  Component.onDestruction: releaseWallpaper()

  function releaseWallpaper() {
    if (WallpaperService.pluginWallpaper === wallpaper)
      WallpaperService.pluginWallpaper = null;
  }

  Component {
    id: wallpaper

    Groove {
      shaderPreset: plugin.cfg.shader ?? plugin.defaults.shader ?? "mono"
      speed: plugin.paused ? 0 : Math.max(0, Math.min(3, plugin.cfg.speed ?? plugin.defaults.speed ?? 1))
      brightness: Math.max(0.1, Math.min(1.5, plugin.cfg.brightness ?? plugin.defaults.brightness ?? 1))
      zoom: Math.max(0.7, Math.min(2, plugin.cfg.zoom ?? plugin.defaults.zoom ?? 1))
      onStatusChanged: {
        if (status === ShaderEffect.Error) {
          Logger.e("GrooveWallpaper", log);
          plugin.releaseWallpaper();
        }
      }
    }
  }
}

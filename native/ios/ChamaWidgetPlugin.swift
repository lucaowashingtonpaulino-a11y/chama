// Vai no target "App" (ios/App/App/). Ponte JS → widget: grava o resumo no App Group e recarrega os widgets.
import Capacitor
import WidgetKit

@objc(ChamaWidgetPlugin)
public class ChamaWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ChamaWidgetPlugin"
    public let jsName = "ChamaWidget"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise)
    ]

    @objc func update(_ call: CAPPluginCall) {
        let data = call.getString("data") ?? ""
        UserDefaults(suiteName: ChamaShared.appGroup)?.set(data, forKey: "data")
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }
}

enum ChamaShared {
    // Troque se mudar o App Group no Xcode (precisa ser igual no app e no widget).
    static let appGroup = "group.org.chama.app"
}

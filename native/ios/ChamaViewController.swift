// Vai no target "App". Registra o plugin local. No Main.storyboard, troque a classe do
// Bridge View Controller para "ChamaViewController" (módulo App).
import Capacitor

class ChamaViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(ChamaWidgetPlugin())
    }
}

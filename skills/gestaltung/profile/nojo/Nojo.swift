// Profil „nojo“ für SwiftUI: Farben, Federn, Vibration, Glas. Ab iOS 18, echtes Liquid Glass ab iOS 26.
import SwiftUI

extension Color {
    static func nojo(_ hell: UInt32, _ dunkel: UInt32) -> Color {
        Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(hex: dunkel) : UIColor(hex: hell) })
    }
    static let nGrund = nojo(0xF2F2F4, 0x1C1C1E)
    static let nFlaeche = nojo(0xFFFFFF, 0x242426)
    static let nFlaeche2 = nojo(0xEBEBEE, 0x2C2C2E)
    static let nSchrift = nojo(0x1C1C1E, 0xF5F5F7)
    static let nLeise = nojo(0x58585D, 0xA1A1A6)
    static let nAkzent = nojo(0x0A6CD6, 0x75B8FF)
    static let nGut = nojo(0x19722F, 0x30D158)
    static let nAchtung = nojo(0x8A5F00, 0xEDBC56)
    static let nFehler = nojo(0xC33A31, 0xFF7971)
}

private extension UIColor {
    convenience init(hex: UInt32) {
        self.init(red: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255, blue: CGFloat(hex & 0xFF) / 255, alpha: 1)
    }
}

extension Animation {
    /// straff für Bedienelemente, weich für große Flächen, knackig für Rückmeldung
    static let nStraff = Animation.interpolatingSpring(mass: 0.9, stiffness: 420, damping: 32)
    static let nWeich = Animation.interpolatingSpring(mass: 1, stiffness: 190, damping: 24)
    static let nKnackig = Animation.interpolatingSpring(mass: 0.8, stiffness: 520, damping: 26)
}

extension View {
    /// Schwebende Bedienelemente. Nur für Dinge über dem Inhalt, nie für Textflächen.
    @ViewBuilder func nGlas<F: Shape>(_ form: F = Capsule()) -> some View {
        if #available(iOS 26, *) { glassEffect(.regular.interactive(), in: form) } else { background(.ultraThinMaterial, in: form) }
    }
}

/// Vibration ist Rückmeldung auf eine Handlung, nie Schmuck: .sensoryFeedback(Fuehlen.auswahl, trigger: wert)
enum Fuehlen {
    static let auswahl = SensoryFeedback.selection
    static let einrasten = SensoryFeedback.impact(weight: .medium, intensity: 0.8)
    static let erfolg = SensoryFeedback.success
}

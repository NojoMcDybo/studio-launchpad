import SwiftUI

@main
struct BeispielApp: App {
    var body: some Scene {
        WindowGroup { Ansicht.beimStart.inhalt }
    }
}

/// Jede Ansicht, die der Ablauf fotografieren soll, steht hier und in ansichten.txt.
enum Ansicht: String, CaseIterable {
    case start, ueber

    /// Der Ablauf startet die App mit „-ansicht ueber“; normal beginnt sie bei „start“.
    static var beimStart: Ansicht {
        UserDefaults.standard.string(forKey: "ansicht").flatMap(Ansicht.init(rawValue:)) ?? .start
    }

    @ViewBuilder var inhalt: some View {
        switch self {
        case .start: StartAnsicht()
        case .ueber: UeberAnsicht()
        }
    }
}

struct StartAnsicht: View {
    @State private var anzahl = 0

    var body: some View {
        NavigationStack {
            VStack(spacing: 24) {
                Text(anzahl, format: .number)
                    .font(.system(size: 72, weight: .semibold))
                    .monospacedDigit()
                    .contentTransition(.numericText())
                Button("Weiter zählen") { withAnimation { anzahl += 1 } }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.large)
                    .sensoryFeedback(.selection, trigger: anzahl)
            }
            .navigationTitle("Beispiel")
            .toolbar { NavigationLink("Über") { UeberAnsicht() } }
        }
    }
}

struct UeberAnsicht: View {
    var body: some View {
        List {
            Section("Datenschutz") { Text("Diese App sammelt keine Daten. Alles bleibt auf dem iPhone.") }
            Section("Impressum") { Text("Name, Anschrift und E-Mail eintragen.") }
        }
        .navigationTitle("Über")
    }
}

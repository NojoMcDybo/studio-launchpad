import XCTest
@testable import Beispiel

final class AnsichtTests: XCTestCase {
    func testOhneAngabeBeginntDieAppBeiStart() {
        UserDefaults.standard.removeObject(forKey: "ansicht")
        XCTAssertEqual(Ansicht.beimStart, .start)
    }

    /// Mit iPad lehnt Apple den Upload ab, solange nicht alle vier Ausrichtungen erlaubt sind
    func testNurFuersIPhone() {
        XCTAssertEqual(Bundle.main.object(forInfoDictionaryKey: "UIDeviceFamily") as? [Int], [1])
    }

    func testAnsichtLaesstSichGezieltOeffnen() {
        UserDefaults.standard.set("ueber", forKey: "ansicht")
        defer { UserDefaults.standard.removeObject(forKey: "ansicht") }
        XCTAssertEqual(Ansicht.beimStart, .ueber)
    }
}

import XCTest
@testable import Beispiel

final class AnsichtTests: XCTestCase {
    func testOhneAngabeBeginntDieAppBeiStart() {
        UserDefaults.standard.removeObject(forKey: "ansicht")
        XCTAssertEqual(Ansicht.beimStart, .start)
    }

    func testAnsichtLaesstSichGezieltOeffnen() {
        UserDefaults.standard.set("ueber", forKey: "ansicht")
        defer { UserDefaults.standard.removeObject(forKey: "ansicht") }
        XCTAssertEqual(Ansicht.beimStart, .ueber)
    }
}

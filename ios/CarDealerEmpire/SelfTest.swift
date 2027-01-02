#if DEBUG
import WebKit

// Only in test builds: runs a script given by the build machine and writes down what it returned. It is not part of the app people download.
enum SelfTest {
    private static var done = false

    static func run(in web: WKWebView, dropWebStorage: @escaping () -> Void) {
        guard !done, let code = ProcessInfo.processInfo.environment["CDE_TEST"], let data = Data(base64Encoded: code), let script = String(data: data, encoding: .utf8) else { return }
        done = true
        let out = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("result.json")
        try? FileManager.default.removeItem(at: out)
        Task { @MainActor in
            var text: String
            do { text = try await web.callAsyncJavaScript(script, contentWorld: .page) as? String ?? "null" } catch { text = (try? JSONEncoder().encode(["failed": "\((error as NSError).userInfo)"])).flatMap { String(data: $0, encoding: .utf8) } ?? "{\"failed\":\"?\"}" }
            try? text.write(to: out, atomically: true, encoding: .utf8)
        }
    }
}
#endif

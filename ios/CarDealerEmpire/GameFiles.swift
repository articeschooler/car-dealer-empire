import Foundation
import UniformTypeIdentifiers
import WebKit

// Hands the game its own files, straight out of the app. Nothing here is downloaded, so the game opens with no connection.
final class GameFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "cde", home = URL(string: "cde://game/")!
    private let root = Bundle.main.resourceURL!.appendingPathComponent("game", isDirectory: true).standardizedFileURL
    private let types = ["js": "text/javascript", "css": "text/css", "html": "text/html", "woff2": "font/woff2", "webmanifest": "application/manifest+json"]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return task.didFailWithError(URLError(.badURL)) }
        let path = url.path.isEmpty || url.path == "/" ? "index.html" : String(url.path.dropFirst())
        let file = root.appendingPathComponent(path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: ["Content-Length": "0"])!)
            return task.didFinish()
        }
        let type = types[file.pathExtension] ?? UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        let text = type.hasPrefix("text/") ? type + "; charset=utf-8" : type
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": text, "Content-Length": String(data.count), "Cache-Control": "no-cache"])!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

// A second copy of the save, kept by the app itself. iOS may clear web storage when a phone runs out of space; this copy stays, and goes along in the phone's own backup.
final class SaveKeeper {
    private(set) var items: [String: String]
    private let file: URL
    private let queue = DispatchQueue(label: "save-keeper")

    init() {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        file = dir.appendingPathComponent("save.json")
        items = (try? Data(contentsOf: file)).flatMap { try? JSONDecoder().decode([String: String].self, from: $0) } ?? [:]
    }

    func set(_ key: String, _ value: String?) {
        guard key.hasPrefix("cde."), items[key] != value else { return }
        items[key] = value
        let copy = items, file = file
        queue.async { if let data = try? JSONEncoder().encode(copy) { try? data.write(to: file, options: .atomic) } }
    }
}

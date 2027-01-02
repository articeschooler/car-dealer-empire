import SafariServices
import UIKit
import WebKit

final class GameViewController: UIViewController {
    private let keeper = SaveKeeper()
    private let buzzer = UIImpactFeedbackGenerator(style: .medium)
    private var web: WKWebView!
    private var dark = false { didSet { setNeedsStatusBarAppearanceUpdate() } }

    override var preferredStatusBarStyle: UIStatusBarStyle { dark ? .lightContent : .darkContent }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "LaunchSky")
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(GameFiles(), forURLScheme: GameFiles.scheme)
        config.mediaTypesRequiringUserActionForPlayback = []
        config.allowsInlineMediaPlayback = true
        config.userContentController.addScriptMessageHandler(Bridge(self), contentWorld: .page, name: "cde")
        web = WKWebView(frame: view.bounds, configuration: config)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.scrollView.contentInsetAdjustmentBehavior = .never // the page handles the notch itself
        web.scrollView.bounces = false
        web.allowsLinkPreview = false
        web.navigationDelegate = self
        web.uiDelegate = self
        view.addSubview(web)
        open()
    }

    private func open() { web.load(URLRequest(url: GameFiles.home)) }

    // Runs before the game does: says it is in the app, and puts back anything the web storage lost.
    private func prepare() {
        let saved = (try? JSONEncoder().encode(keeper.items)).flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
        let version = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0"
        guard let url = Bundle.main.url(forResource: "native", withExtension: "js"), let code = try? String(contentsOf: url, encoding: .utf8) else { return }
        let controller = web.configuration.userContentController
        controller.removeAllUserScripts()
        // the save is handed over as text and parsed, never run as code
        let quoted = (try? JSONEncoder().encode(saved)).flatMap { String(data: $0, encoding: .utf8) } ?? "\"{}\""
        controller.addUserScript(WKUserScript(source: "(\(code))(\(quoted), \"\(version)\")", injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }

    fileprivate func handle(_ message: [String: Any], reply: @escaping (Any?, String?) -> Void) {
        switch message["k"] as? String {
        case "keep":
            if let key = message["key"] as? String { keeper.set(key, message["value"] as? String) }
            reply(true, nil)
        case "buzz":
            buzzer.impactOccurred(intensity: (message["strong"] as? Bool ?? false) ? 1 : 0.6)
            reply(true, nil)
        case "dark":
            dark = message["on"] as? Bool ?? false
            reply(true, nil)
        case "copy":
            UIPasteboard.general.string = message["text"] as? String
            reply(true, nil)
        case "share":
            share(message, reply: reply)
        default:
            reply(nil, "Unknown request")
        }
    }

    private func share(_ message: [String: Any], reply: @escaping (Any?, String?) -> Void) {
        var things: [Any] = []
        if let image = (message["image"] as? String).flatMap({ Data(base64Encoded: $0) }).flatMap({ UIImage(data: $0) }) { things.append(image) }
        if let text = message["text"] as? String, !text.isEmpty { things.append(text) }
        guard !things.isEmpty, presentedViewController == nil else { return reply(nil, "Nothing to share") }
        let sheet = UIActivityViewController(activityItems: things, applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.maxY - 80, width: 1, height: 1)
        sheet.completionWithItemsHandler = { _, done, _, _ in done ? reply(true, nil) : reply(nil, "Cancelled") }
        present(sheet, animated: true)
    }

    fileprivate func openOutside(_ url: URL) {
        guard ["http", "https"].contains(url.scheme ?? ""), presentedViewController == nil else { return }
        present(SFSafariViewController(url: url), animated: true)
    }
}

extension GameViewController: WKNavigationDelegate, WKUIDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { return decisionHandler(.cancel) }
        if url.scheme == GameFiles.scheme {
            if action.targetFrame?.isMainFrame ?? true { prepare() }
            return decisionHandler(.allow)
        }
        if url.scheme == "about" || url.scheme == "blob" || url.scheme == "data" { return decisionHandler(action.targetFrame?.isMainFrame == false ? .allow : .cancel) }
        decisionHandler(.cancel)
        openOutside(url)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url { openOutside(url) }
        return nil
    }

    // iOS can close the page while the app is in the background. Open it again; the save is already stored.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { open() }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        #if DEBUG
        SelfTest.run(in: webView, dropWebStorage: open)
        #endif
    }
}

// The page's message channel holds its handler strongly, so this small go-between avoids a loop.
private final class Bridge: NSObject, WKScriptMessageHandlerWithReply {
    weak var game: GameViewController?
    init(_ game: GameViewController) { self.game = game }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.protocol == GameFiles.scheme, let body = message.body as? [String: Any], let game else { return replyHandler(nil, "Not allowed") }
        game.handle(body, reply: replyHandler)
    }
}

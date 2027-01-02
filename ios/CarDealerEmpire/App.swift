import AVFoundation
import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Game sounds follow the silent switch and never stop the player's own music.
        try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default)
        return true
    }

    func application(_ application: UIApplication, configurationForConnecting session: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Main", sessionRole: session.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var task = UIBackgroundTaskIdentifier.invalid

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = GameViewController()
        window.makeKeyAndVisible()
        self.window = window
    }

    // When the player leaves, give the game a few seconds to finish saving online.
    func sceneDidEnterBackground(_ scene: UIScene) {
        finish()
        task = UIApplication.shared.beginBackgroundTask { [weak self] in self?.finish() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 8) { [weak self] in self?.finish() }
    }

    func sceneWillEnterForeground(_ scene: UIScene) { finish() }

    private func finish() {
        guard task != .invalid else { return }
        UIApplication.shared.endBackgroundTask(task)
        task = .invalid
    }
}

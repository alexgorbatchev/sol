import Foundation

final class Toast: NSPanel, NSWindowDelegate {
  init(contentRect: NSRect) {
    // Borderless so the corner radius and shadow come from ToastManager's
    // appearance instead of the system title-bar window chrome.
    super.init(
      contentRect: contentRect,
      styleMask: [.borderless, .nonactivatingPanel],
      backing: .buffered,
      defer: false
    )

    self.level = .floating
    self.collectionBehavior.insert(.fullScreenAuxiliary)
    self.collectionBehavior.insert(.canJoinAllSpaces)
    self.isMovable = false
    self.isMovableByWindowBackground = false
    self.isReleasedWhenClosed = false
    self.isOpaque = false
    self.backgroundColor = .clear
    self.setFrameAutosaveName("")
  }

  override var canBecomeKey: Bool {
    return false
  }

  override var canBecomeMain: Bool {
    return false
  }

}

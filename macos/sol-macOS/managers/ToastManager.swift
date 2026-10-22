struct ToastAppearance {
  var fontFamily: String?
  var fontSize: CGFloat
  var cornerRadius: CGFloat
  var hasShadow: Bool

  static let standard = ToastAppearance(
    fontFamily: nil, fontSize: NSFont.systemFontSize, cornerRadius: 16, hasShadow: true)

  init(fontFamily: String?, fontSize: CGFloat, cornerRadius: CGFloat, hasShadow: Bool) {
    self.fontFamily = fontFamily
    self.fontSize = fontSize
    self.cornerRadius = cornerRadius
    self.hasShadow = hasShadow
  }

  init(_ dictionary: NSDictionary) {
    let standard = ToastAppearance.standard
    fontFamily = dictionary["fontFamily"] as? String
    fontSize = (dictionary["fontSize"] as? NSNumber).map { CGFloat($0.doubleValue) } ?? standard.fontSize
    cornerRadius = max(
      0, (dictionary["cornerRadius"] as? NSNumber).map { CGFloat($0.doubleValue) } ?? standard.cornerRadius)
    hasShadow = (dictionary["hasShadow"] as? NSNumber)?.boolValue ?? standard.hasShadow
  }

  var font: NSFont {
    if let fontFamily,
      let font = NSFont(descriptor: NSFontDescriptor(fontAttributes: [.family: fontFamily]), size: fontSize)
    {
      return font
    }
    return NSFont.systemFont(ofSize: fontSize)
  }
}

class ToastManager {
  private static let fadeDuration: TimeInterval = 0.2

  private var toastWindow: Toast = Toast(contentRect: .zero)
  private var shellOuputView: ShellOutputView!
  private var dismissWorkItem: DispatchWorkItem?
  // Incremented on every presentation so a fade-out that finishes after a newer
  // toast appeared does not hide it.
  private var presentationID = 0

  var appearance = ToastAppearance.standard

  static public let shared = ToastManager()

  func appendShellOutput(_ text: String) {
    shellOuputView?.appendOutput(text)
  }

  func setShellSuccessStyle() {
    shellOuputView?.setSuccessStyle()
  }

  func setShellFailedStyle() {
    shellOuputView?.setFailedStyle()
  }

  func closeShellOutput() {
    shellOuputView = nil
    dismissToast()
  }

  func showShellOutput() {
    guard let screen = PanelManager.shared.getPreferredScreen()
    else {
      return
    }

    shellOuputView = ShellOutputView()
    shellOuputView.layoutSubtreeIfNeeded()

    let contentSize = NSSize(width: 500, height: 200)

    // Position the window at the bottom right corner of the screen
    let x = screen.frame.origin.x + screen.frame.size.width - contentSize.width - 20
    let y = screen.frame.origin.y + 20

    present(shellOuputView, size: contentSize, origin: NSPoint(x: x, y: y))
  }

  func showToast(
    _ text: String, variant: String, timeout: NSNumber?, image: NSImage?
  ) {
    guard let screen = PanelManager.shared.getPreferredScreen()
    else {
      return
    }

    let variantEnum: ToastVariant =
      switch variant {
      case "error": .error
      case "success": .success
      default: .none
      }

    let toastView = ToastView(
      text: text,
      variant: variantEnum,
      font: appearance.font,
      image: image,
      dismissCallback: {
        DispatchQueue.main.async {
          self.dismissToast()
        }
      }
    )
    toastView.layoutSubtreeIfNeeded()

    let contentSize = toastView.intrinsicContentSize

    // 0 is calculated from the origin of the main screen, which means screen.frame.origin.x can be negative
    let x =
      screen.frame.origin.x
      + (screen.frame.size.width / 2 - contentSize.width / 2)
    var y = screen.frame.origin.y + screen.frame.size.height * 0.1

    if image != nil {
      y = screen.frame.origin.y + contentSize.height
    }

    present(toastView, size: contentSize, origin: NSPoint(x: x, y: y))

    let workItem = DispatchWorkItem { [weak self] in
      self?.dismissToast()
    }
    dismissWorkItem = workItem
    DispatchQueue.main.asyncAfter(
      deadline: .now() + (timeout?.doubleValue ?? 2), execute: workItem)
  }

  func dismissToast() {
    dismissWorkItem?.cancel()
    dismissWorkItem = nil

    let dismissedPresentationID = presentationID
    NSAnimationContext.runAnimationGroup(
      { context in
        context.duration = Self.fadeDuration
        toastWindow.animator().alphaValue = 0
      },
      completionHandler: {
        guard self.presentationID == dismissedPresentationID else {
          return
        }
        self.toastWindow.orderOut(nil)
      })
  }

  private func present(_ contentView: NSView, size: NSSize, origin: NSPoint) {
    dismissWorkItem?.cancel()
    dismissWorkItem = nil
    presentationID += 1

    let frame = NSRect(origin: .zero, size: size)
    let cornerRadius = min(appearance.cornerRadius, size.width / 2, size.height / 2)

    contentView.frame = frame
    // The effect view's mask image does not clip its subviews, so the content
    // (e.g. the variant gradient) is clipped to the same radius separately.
    contentView.wantsLayer = true
    contentView.layer?.cornerRadius = cornerRadius
    contentView.layer?.masksToBounds = true

    let effectView = NSVisualEffectView(frame: frame)
    effectView.autoresizingMask = [.width, .height]
    effectView.material = .hudWindow
    effectView.blendingMode = .behindWindow
    effectView.state = .active
    effectView.maskImage = Self.maskImage(cornerRadius: cornerRadius)
    effectView.addSubview(contentView)

    toastWindow.contentView = effectView
    toastWindow.hasShadow = appearance.hasShadow
    toastWindow.setFrame(NSRect(origin: origin, size: size), display: true)
    toastWindow.invalidateShadow()

    if !toastWindow.isVisible {
      toastWindow.alphaValue = 0
    }
    toastWindow.orderFront(nil)
    NSAnimationContext.runAnimationGroup { context in
      context.duration = Self.fadeDuration
      toastWindow.animator().alphaValue = 1
    }
  }

  // Smallest stretchable rounded-rect mask, per NSVisualEffectView.maskImage's guidance.
  private static func maskImage(cornerRadius: CGFloat) -> NSImage {
    let edge = cornerRadius * 2 + 1
    let image = NSImage(size: NSSize(width: edge, height: edge), flipped: false) { rect in
      NSColor.black.setFill()
      NSBezierPath(roundedRect: rect, xRadius: cornerRadius, yRadius: cornerRadius).fill()
      return true
    }
    image.capInsets = NSEdgeInsets(
      top: cornerRadius, left: cornerRadius, bottom: cornerRadius, right: cornerRadius)
    image.resizingMode = .stretch
    return image
  }
}

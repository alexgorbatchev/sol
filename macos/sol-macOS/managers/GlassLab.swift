import AppKit

/// Developer playground for Liquid Glass: a preview window shaped like Sol’s panel plus controls
/// for every glass setting. Launch Sol with `SOL_GLASS_LAB=1` (`just glass-lab`) to enable it;
/// otherwise it never loads.
///
/// The underscored keys are private `NSGlassEffectView` settings. Their values and meanings come
/// from the reverse-engineering notes for macOS 26.6 and 27.0 at
/// https://github.com/Mx-Iris/UIFoundation/blob/main/Researchs/AppKit-NSGlassEffectView-PrivateConfiguration.md
/// Every option offered here is a value that report lists as valid: AppKit terminates the process
/// for out-of-range `_interactionState` and `_adaptiveAppearance` values.
struct GlassLabSettings: Codable, Equatable {
  var glassEnabled = true
  var variant = 1
  var subvariant: String?
  var contentLensing = 0
  var subduedState = 0
  var scrimState = 0
  var adaptiveAppearance = 2
  var interactionState = 0
  var useReducedShadowRadius = false
  var cornerRadius: Double = 16
  var tintHex: String?
  /// `#RRGGBBAA` drawn in the glass shape; nil for none.
  var fillHex: String?
  /// 0 behind the glass, 1 inside it.
  var fillPlacement = 0
  var windowHasShadow = true
  /// A layer shadow drawn by the lab instead of the window’s fixed one.
  var customShadow = false
  var shadowOpacity: Double = 0.35
  var shadowRadius: Double = 24
  var shadowOffsetY: Double = -8
  /// `glassBackground` filter inputs set by the lab. Keys left out keep AppKit’s value.
  var filterInputs: [String: Double] = [:]
  /// A titled window draws its own frame and system corner radius around the glass.
  var windowTitled = false
}

enum GlassLabOptions {
  static let variants: [(value: Int, name: String)] = [
    (0, "default"), (1, "regular"), (2, "clear"), (3, "dock"), (4, "appIcons"), (5, "widgets"),
    (6, "text"), (7, "avplayer"), (8, "facetime"), (9, "controlCenter"),
    (10, "notificationCenter"), (11, "monogram"), (12, "bubbles"), (13, "identity"),
    (14, "focusBorder"), (15, "keyboard"), (16, "sidebar"), (17, "abuttedSidebar"),
    (18, "inspector"), (19, "loupe"), (20, "cartouchePopover"),
  ]

  /// Names DesignLibrary accepts on macOS 26.6. Unknown names are ignored by AppKit.
  static let subvariants = [
    "lockscreenControls", "lockscreenNotifications", "homescreenClose", "camera",
    "posterSwitcher", "homescreenResizeHandle", "cursorAccessory", "homescreenFolder", "tab",
    "focusedButtonFill", "entryField", "volumeSlider", "customizeSheet", "watchFacePhotos",
    "watchFacePhotosMini", "watchFaceFlowStencil", "watchFaceFlowSolid", "watchPasscode",
    "homescreenAppLibraryPod", "menu", "watchSmartStack", "watchSmartStackAnimatedContent",
    "siriSnippet", "alarmSlider", "mapsSign", "sheet", "messagesTapback", "cluster",
    "secondaryCluster", "watchDetuned", "tvPortraitClock", "track", "iOSNotificationCenter",
  ]

  static let contentLensing: [(value: Int, name: String)] = [(0, "automatic"), (1, "off"), (2, "on")]
  static let forcedState: [(value: Int, name: String)] = [(0, "automatic"), (1, "forced")]
  static let adaptiveAppearance: [(value: Int, name: String)] = [(0, "automatic"), (1, "off"), (2, "on")]
  static let interactionState: [(value: Int, name: String)] = [(0, "idle"), (1, "pressed"), (2, "rollover")]

  /// Per-value tooltips. Where AppKit uses a value, the text says where; the rest are names
  /// DesignLibrary defines with no AppKit caller, so their look is only discoverable here.
  static let variantHelp: [Int: String] = [
    0: "Initial value of a new glass view. Renders the same as 1 regular.",
    1: "Public .regular style. AppKit also uses it for the selected window tab.",
    2: "Public .clear style.",
    7: "AppKit uses it for toolbars shown over video.",
    13: "\"identity\": the glass-less look AppKit uses for unselected window tabs.",
    16: "A sidebar recipe. Split-view sidebars use 17 instead.",
    17: "What AppKit uses for split-view sidebars.",
    18: "What AppKit uses for split-view inspectors.",
    20: "What AppKit uses for popovers that have an arrow.",
  ]
  static let unusedVariantHelp = "Not used by AppKit; a system recipe named in DesignLibrary."

  static let contentLensingHelp: [Int: String] = [
    0: "Default. Behaves exactly like 1.",
    1: "What AppKit itself sets. Behaves exactly like 0.",
    2: "The only value that changes anything: requests DesignLibrary's lensing effect.",
  ]
  static let subduedHelp: [Int: String] = [
    0: "Default: subdued only when the system decides to.",
    1: "Always use the subdued look (AppKit: toolbar customization palette, inactive video controls).",
  ]
  static let scrimHelp: [Int: String] = [
    0: "Default.",
    1: "Force the scrim option. Nothing in macOS sets this.",
  ]
  static let adaptiveAppearanceHelp: [Int: String] = [
    0: "Behaves exactly like 2.",
    1: "Never flip. What AppKit's sidebars, popovers and menus use.",
    2: "Default: flip content between light and dark based on what is behind the glass.",
  ]
  static let interactionStateHelp: [Int: String] = [
    0: "Default: no interaction.",
    1: "Look of glass being pressed.",
    2: "Look of glass under the pointer (hover).",
  ]

  /// Inputs of Core Animation’s private `glassBackground` filter, which draws the glass. Names
  /// and AppKit’s values were read from the live layer tree on macOS 26.6; the ranges are guesses
  /// wide enough to see each one’s effect.
  static let filterInputs: [(key: String, range: ClosedRange<Double>, help: String)] = [
    ("inputInnerRefractionAmount", -400...200, "How strongly the inner edge bends what is behind it. Negative bends inward."),
    ("inputInnerRefractionHeight", 0...120, "How far in from the edge the inner bending reaches, in points."),
    ("inputOuterRefractionAmount", -200...200, "Bending at the outermost rim."),
    ("inputOuterRefractionHeight", 0...120, "Width of the outer rim band, in points."),
    ("inputRefractionOpacity", 0...1, "Opacity of a separate refraction layer."),
    ("inputBlurRadius", 0...60, "Frost: blur of what is behind the glass."),
    ("inputBleedAmount", 0...200, "Color bleeding in from the edges."),
    ("inputBleedHeight", 0...120, "How far the bleed reaches."),
    ("inputBleedBlurRadius", 0...60, "Blur of the bleed."),
    ("inputBleedOpacity", 0...1, "Opacity of the bleed."),
    ("inputShadowOpacity", 0...1, "Opacity of the glass’s own inner shadow."),
    ("inputShadowAmount", 0...200, "Strength of the inner shadow."),
    ("inputShadowHeight", 0...120, "Reach of the inner shadow."),
    ("inputShadowBlurRadius", 0...60, "Softness of the inner shadow."),
    ("inputFaceOpacity", 0...1, "Opacity of a flat “face” layer across the glass."),
    ("inputSDRShadowOpacity", 0...1, "Edge shading on standard-range displays."),
  ]

  static let privateIntegerKeys = [
    "_variant", "_contentLensing", "_subduedState", "_scrimState", "_adaptiveAppearance",
    "_interactionState",
  ]
}

/// Owns the preview window and its controls. Sol’s own panel is left alone, so the preview never
/// competes with Sol’s search field for the keyboard.
final class GlassLab: NSObject {
  private(set) var settings = GlassLabSettings()
  private let preview = GlassLabPreviewWindow()
  private var glassView: NSView
  private var controls: GlassLabWindow?

  /// Returns a lab when Sol was launched with `SOL_GLASS_LAB=1` on macOS 26 or later.
  static func makeIfRequested() -> GlassLab? {
    guard ProcessInfo.processInfo.environment["SOL_GLASS_LAB"] == "1" else { return nil }
    guard #available(macOS 26, *) else {
      NSLog("Glass Lab requires macOS 26; SOL_GLASS_LAB is ignored")
      return nil
    }
    return GlassLab(glassView: NSGlassEffectView())
  }

  private init(glassView: NSView) {
    self.glassView = glassView
    super.init()
    NotificationCenter.default.addObserver(
      self, selector: #selector(previewDidMove), name: NSWindow.didMoveNotification, object: preview)
    apply()
  }

  /// Shows the preview and asks to activate Sol with the controls key, so their lists get arrow
  /// keys. macOS may keep the current app active; clicking the controls then activates Sol.
  func show() {
    preview.orderFrontRegardless()
    if controls == nil {
      let controls = GlassLabWindow(lab: self)
      controls.onClose = { [weak self] in self?.end() }
      self.controls = controls
    }
    controls?.show(beside: preview.frame)
    NSApp.activate()
    controls?.makeKey()
    refreshShadow()
  }

  /// Closes the preview once the controls are closed. Sol keeps running normally.
  private func end() {
    NotificationCenter.default.removeObserver(self)
    preview.close()
  }

  @objc private func previewDidMove(_ notification: Notification) {
    controls?.show(beside: preview.frame)
  }

  /// A borderless window derives its shadow from its drawn pixels and keeps it until invalidated,
  /// so recompute it after the next display pass whenever the shape may have changed.
  private func refreshShadow() {
    DispatchQueue.main.async { [preview] in
      preview.invalidateShadow()
    }
  }

  func update(_ change: (inout GlassLabSettings) -> Void) {
    change(&settings)
    apply()
  }

  func reset() {
    settings = GlassLabSettings()
    replaceGlass()
  }

  /// Loads settings from Copy values output (or its `settings` object). Keys it lacks, such as ones
  /// added after it was copied, keep their defaults. Returns false when the text is not usable.
  func importJSON(_ text: String) -> Bool {
    guard let data = text.data(using: .utf8),
      let object = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
      let defaults = try? JSONSerialization.jsonObject(with: JSONEncoder().encode(GlassLabSettings()))
        as? [String: Any]
    else { return false }
    let pasted = (object["settings"] as? [String: Any]) ?? object
    let merged = defaults.merging(pasted) { _, new in new }
    guard let mergedData = try? JSONSerialization.data(withJSONObject: merged),
      let imported = try? JSONDecoder().decode(GlassLabSettings.self, from: mergedData)
    else { return false }
    settings = imported
    replaceGlass()
    return true
  }

  /// Drops the lab’s filter overrides. AppKit only writes the filter inputs when it builds the
  /// glass, so a fresh glass view is the way back to its values.
  func resetFilter() {
    settings.filterInputs = [:]
    replaceGlass()
  }

  private func replaceGlass() {
    guard #available(macOS 26, *) else { return }
    glassView = NSGlassEffectView()
    apply()
  }

  /// AppKit’s current value for a `glassBackground` input, or nil before the glass has drawn.
  func liveFilterValue(_ key: String) -> Double? {
    glassBackgroundLayers().first?.value(forKeyPath: "filters.glassBackground.\(key)") as? Double
  }

  private func glassBackgroundLayers() -> [CALayer] {
    var found: [CALayer] = []
    func walk(_ layer: CALayer) {
      let names = (layer.filters as? [NSObject])?.compactMap { $0.value(forKey: "name") as? String }
      if names?.contains("glassBackground") == true {
        found.append(layer)
      }
      layer.sublayers?.forEach(walk)
    }
    glassView.layer.map(walk)
    return found
  }

  /// Writes the overrides once the glass has built its layers, and again after every change, since
  /// AppKit may rebuild the filter when another setting changes.
  private func applyFilterInputs() {
    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      for layer in glassBackgroundLayers() {
        for (key, value) in settings.filterInputs {
          layer.setValue(value, forKeyPath: "filters.glassBackground.\(key)")
        }
      }
      controls?.syncControls()
    }
  }

  func apply() {
    guard #available(macOS 26, *), let glass = glassView as? NSGlassEffectView else { return }

    // The public style setter stores `_variant` 1 or 2; set it too so those two survive an OS
    // that drops the private setter.
    switch settings.variant {
    case 1: glass.style = .regular
    case 2: glass.style = .clear
    default: break
    }
    setPrivate(glass, "_variant", settings.variant)
    setPrivate(glass, "_subvariant", settings.subvariant)
    setPrivate(glass, "_contentLensing", settings.contentLensing)
    setPrivate(glass, "_subduedState", settings.subduedState)
    setPrivate(glass, "_scrimState", settings.scrimState)
    setPrivate(glass, "_adaptiveAppearance", settings.adaptiveAppearance)
    setPrivate(glass, "_interactionState", settings.interactionState)
    setPrivate(glass, "_useReducedShadowRadius", settings.useReducedShadowRadius)
    glass.cornerRadius = settings.cornerRadius
    glass.tintColor = settings.tintHex.flatMap(NSColor.init(glassLabHex:))

    preview.setBackground(settings.glassEnabled ? glass : nil)
    preview.setTitled(settings.windowTitled)
    preview.setContentCornerRadius(settings.cornerRadius)
    preview.setFill(
      settings.fillHex.flatMap(NSColor.init(glassLabHex:)), insideGlass: settings.fillPlacement == 1)
    preview.hasShadow = settings.windowHasShadow && !settings.customShadow
    preview.setShadow(
      settings.customShadow
        ? (opacity: settings.shadowOpacity, radius: settings.shadowRadius, offsetY: settings.shadowOffsetY)
        : nil)
    refreshShadow()
    applyFilterInputs()
  }

  /// JSON with the requested settings and what the glass view reports back for each private key,
  /// so a value AppKit ignored is visible next to the one that was asked for.
  func exportJSON() -> String {
    var applied: [String: Any] = [:]
    for key in GlassLabOptions.privateIntegerKeys + ["_subvariant", "_useReducedShadowRadius"]
    where glassView.responds(to: NSSelectorFromString(key)) {
      applied[key] = glassView.value(forKey: key) ?? NSNull()
    }
    applied["cornerRadius"] = glassView.value(forKey: "cornerRadius")
    var filter: [String: Any] = [:]
    for input in GlassLabOptions.filterInputs {
      filter[input.key] = liveFilterValue(input.key) ?? NSNull()
    }
    applied["glassBackground"] = filter

    let encoder = JSONEncoder()
    encoder.outputFormatting = [.sortedKeys]
    let settingsObject =
      (try? encoder.encode(settings)).flatMap { try? JSONSerialization.jsonObject(with: $0) }
      ?? [:]
    let variantName = GlassLabOptions.variants.first { $0.value == settings.variant }?.name

    let payload: [String: Any] = [
      "macOS": ProcessInfo.processInfo.operatingSystemVersionString,
      "variantName": variantName ?? NSNull(),
      "settings": settingsObject,
      "applied": applied,
    ]
    let data = try? JSONSerialization.data(
      withJSONObject: payload, options: [.prettyPrinted, .sortedKeys])
    return data.flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
  }

  private func setPrivate(_ view: NSView, _ key: String, _ value: Any?) {
    let setter = "set\(key):"
    guard view.responds(to: NSSelectorFromString(setter)) else {
      NSLog("Glass Lab: NSGlassEffectView does not respond to \(setter)")
      return
    }
    view.setValue(value, forKey: key)
  }
}

extension NSColor {
  /// Parses `#RRGGBBAA`.
  convenience init?(glassLabHex hex: String) {
    let digits = hex.hasPrefix("#") ? String(hex.dropFirst()) : hex
    guard digits.count == 8, let value = UInt32(digits, radix: 16) else { return nil }
    self.init(
      srgbRed: CGFloat((value >> 24) & 0xFF) / 255,
      green: CGFloat((value >> 16) & 0xFF) / 255,
      blue: CGFloat((value >> 8) & 0xFF) / 255,
      alpha: CGFloat(value & 0xFF) / 255
    )
  }

  var glassLabHex: String? {
    guard let srgb = usingColorSpace(.sRGB) else { return nil }
    let components = [srgb.redComponent, srgb.greenComponent, srgb.blueComponent, srgb.alphaComponent]
    return "#" + components.map { String(format: "%02X", Int(($0 * 255).rounded())) }.joined()
  }
}

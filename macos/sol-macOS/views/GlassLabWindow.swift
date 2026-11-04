import AppKit

/// Controls for `GlassLab`. A regular utility panel that Glass Lab makes key, so the option lists
/// take arrow keys.
final class GlassLabWindow: NSPanel {
  /// Called after the window closes, from its close button, the Close button or Esc.
  var onClose: (() -> Void)?

  private let lab: GlassLab
  private var targets: [ClosureTarget] = []
  private var syncs: [() -> Void] = []

  init(lab: GlassLab) {
    self.lab = lab
    super.init(
      contentRect: NSRect(x: 0, y: 0, width: 520, height: 10),
      styleMask: [.titled, .closable, .utilityWindow],
      backing: .buffered,
      defer: false
    )
    title = "Glass Lab"
    level = .floating
    hidesOnDeactivate = false
    isReleasedWhenClosed = false
    collectionBehavior.insert(.canJoinAllSpaces)
    collectionBehavior.insert(.fullScreenAuxiliary)
    buildContent()
  }

  override func close() {
    super.close()
    onClose?()
  }

  /// Esc closes Glass Lab.
  override func cancelOperation(_ sender: Any?) {
    close()
  }

  func show(beside frame: NSRect) {
    var origin = NSPoint(x: frame.maxX + 16, y: frame.maxY - self.frame.height)
    if let visible = (screen ?? NSScreen.main)?.visibleFrame {
      origin.y = max(origin.y, visible.minY)
    }
    setFrameOrigin(origin)
    orderFront(nil)
  }

  private func buildContent() {
    let lists = NSStackView(views: [
      optionList(
        title: "_variant",
        description: "Which system glass recipe to draw. 1 and 2 are the public styles.",
        options: GlassLabOptions.variants.map { "\($0.value) \($0.name)" },
        selectedIndex: { settings in
          GlassLabOptions.variants.firstIndex { $0.value == settings.variant } ?? 0
        },
        select: { settings, index in settings.variant = GlassLabOptions.variants[index].value },
        help: { index in
          let value = GlassLabOptions.variants[index].value
          return GlassLabOptions.variantHelp[value] ?? GlassLabOptions.unusedVariantHelp
        }),
      optionList(
        title: "_subvariant",
        description: "A named preset on top of the variant. AppKit only uses \"tab\" and \"menu\".",
        options: ["none"] + GlassLabOptions.subvariants,
        selectedIndex: { settings in
          settings.subvariant.flatMap { GlassLabOptions.subvariants.firstIndex(of: $0) }
            .map { $0 + 1 } ?? 0
        },
        select: { settings, index in
          settings.subvariant = index == 0 ? nil : GlassLabOptions.subvariants[index - 1]
        },
        help: { index in
          index == 0
            ? "No preset."
            : "Unknown names are ignored, so a name that changes nothing may not exist on this macOS."
        }),
    ])
    lists.orientation = .horizontal
    lists.alignment = .top
    lists.distribution = .fillEqually
    lists.spacing = 16

    let grid = NSGridView()
    grid.rowSpacing = 6
    grid.columnSpacing = 12

    addRow(
      grid, "Glass background", checkbox(\.glassEnabled),
      "Draws Sol in an NSGlassEffectView. Off restores Sol\u{2019}s current blur (NSVisualEffectView).")
    addRow(
      grid, "_contentLensing",
      segments(GlassLabOptions.contentLensing, \.contentLensing, help: GlassLabOptions.contentLensingHelp),
      "Lensing effect. Only 2 changes anything, and AppKit never turns it on itself.")
    addRow(
      grid, "_subduedState",
      segments(GlassLabOptions.forcedState, \.subduedState, help: GlassLabOptions.subduedHelp),
      "1 forces the dimmer \"subdued\" glass, which Apple ties to inactive windows.")
    addRow(
      grid, "_scrimState",
      segments(GlassLabOptions.forcedState, \.scrimState, help: GlassLabOptions.scrimHelp),
      "1 forces a \"scrim\" option. Nothing in macOS sets it; what it draws is untested.")
    addRow(
      grid, "_adaptiveAppearance",
      segments(
        GlassLabOptions.adaptiveAppearance, \.adaptiveAppearance,
        help: GlassLabOptions.adaptiveAppearanceHelp),
      "Whether text and icons inside the glass switch between light and dark to match what is behind it.")
    addRow(
      grid, "_interactionState",
      segments(
        GlassLabOptions.interactionState, \.interactionState,
        help: GlassLabOptions.interactionStateHelp),
      "Shows the glass as idle, pressed or hovered. Meant for buttons, not panels.")
    addRow(
      grid, "_useReducedShadowRadius", checkbox(\.useReducedShadowRadius),
      "Undocumented; the name suggests a tighter shadow around the glass.")
    addRow(
      grid, "cornerRadius", slider(\.cornerRadius, range: 0...40, format: "%.0f"),
      "Roundness of the glass corners, in points.")
    addRow(
      grid, "tintColor", tintControls(),
      "Shifts the glass toward a color; the slider sets how strongly.")
    addRow(
      grid, "Fill", fillControls(),
      "A color in the glass shape; the slider sets its opacity. Apple suggests 35% black under clear glass over bright content. Behind: under the glass, which bends it. Inside: over the glass, under the content.")
    addRow(
      grid, "Window shadow", checkbox(\.windowHasShadow),
      "The macOS drop shadow around the preview.")
    addRow(
      grid, "Custom shadow", customShadowControls(),
      "Replaces the window shadow with an adjustable one: opacity, blur radius and vertical offset.")
    addRow(
      grid, "Window titled", checkbox(\.windowTitled),
      "On: macOS draws its own window frame and corners around the glass (the double-corner look). Off: the glass alone sets the shape.")
    let filterTitle = NSTextField(labelWithString: "glassBackground filter")
    filterTitle.font = .boldSystemFont(ofSize: NSFont.smallSystemFontSize)
    let resetFilter = NSButton(title: "Reset filter", target: nil, action: nil)
    resetFilter.controlSize = .small
    bind(resetFilter) { [weak self] _ in self?.lab.resetFilter() }
    grid.addRow(with: [filterTitle, resetFilter])
    grid.addRow(with: [
      NSGridCell.emptyContentView,
      helpLabel(
        "Private Core Animation filter that draws the glass. Undocumented: names come from the live layer tree, ranges are guesses. Sliders start at AppKit’s values."),
    ])
    for input in GlassLabOptions.filterInputs {
      addRow(
        grid, input.key.replacingOccurrences(of: "input", with: ""),
        filterSlider(input.key, range: input.range), input.help)
    }

    grid.column(at: 0).xPlacement = .trailing
    grid.rowAlignment = .firstBaseline

    let reset = NSButton(title: "Reset", target: nil, action: nil)
    bind(reset) { [weak self] _ in
      self?.lab.reset()
      self?.syncControls()
    }
    let copy = NSButton(title: "Copy values", target: nil, action: nil)
    copy.keyEquivalent = "\r"
    bind(copy) { [weak self] _ in
      guard let self else { return }
      NSPasteboard.general.clearContents()
      NSPasteboard.general.setString(lab.exportJSON(), forType: .string)
    }
    let paste = NSButton(title: "Paste values", target: nil, action: nil)
    bind(paste) { [weak self] _ in
      guard let self else { return }
      let text = NSPasteboard.general.string(forType: .string) ?? ""
      if lab.importJSON(text) {
        syncControls()
      } else {
        NSSound.beep()
      }
    }
    let closeButton = NSButton(title: "Close", target: nil, action: nil)
    bind(closeButton) { [weak self] _ in self?.close() }
    let buttons = NSStackView(views: [reset, copy, paste, closeButton])

    let content = NSStackView(views: [buttons, lists, grid])
    content.orientation = .vertical
    content.alignment = .leading
    content.spacing = 16
    content.edgeInsets = NSEdgeInsets(top: 16, left: 16, bottom: 16, right: 16)
    lists.widthAnchor.constraint(equalTo: content.widthAnchor, constant: -32).isActive = true

    // Scrolls when the controls are taller than the screen.
    let document = FlippedView()
    content.translatesAutoresizingMaskIntoConstraints = false
    document.addSubview(content)
    let scrollView = NSScrollView()
    scrollView.hasVerticalScroller = true
    scrollView.drawsBackground = false
    scrollView.documentView = document
    document.translatesAutoresizingMaskIntoConstraints = false
    NSLayoutConstraint.activate([
      content.topAnchor.constraint(equalTo: document.topAnchor),
      content.bottomAnchor.constraint(equalTo: document.bottomAnchor),
      content.leadingAnchor.constraint(equalTo: document.leadingAnchor),
      content.trailingAnchor.constraint(equalTo: document.trailingAnchor),
      document.widthAnchor.constraint(equalTo: scrollView.contentView.widthAnchor),
    ])

    contentView = scrollView
    var size = content.fittingSize
    if let visible = NSScreen.main?.visibleFrame {
      size.height = min(size.height, visible.height - 32)
    }
    setContentSize(size)
    syncControls()
  }

  private func addRow(_ grid: NSGridView, _ title: String, _ control: NSView, _ description: String) {
    grid.addRow(with: [rowTitle(title), control])
    grid.addRow(with: [NSGridCell.emptyContentView, helpLabel(description)])
  }

  private func rowTitle(_ title: String) -> NSTextField {
    let label = NSTextField(labelWithString: title)
    label.font = .monospacedSystemFont(ofSize: NSFont.smallSystemFontSize, weight: .regular)
    return label
  }

  private func helpLabel(_ text: String) -> NSTextField {
    let help = NSTextField(wrappingLabelWithString: text)
    help.font = .systemFont(ofSize: NSFont.smallSystemFontSize)
    help.textColor = .secondaryLabelColor
    help.preferredMaxLayoutWidth = 320
    return help
  }

  func syncControls() {
    syncs.forEach { $0() }
  }

  private func bind(_ control: NSControl, _ handler: @escaping (NSControl) -> Void) {
    let target = ClosureTarget { sender in handler(sender) }
    targets.append(target)
    control.target = target
    control.action = #selector(ClosureTarget.fire(_:))
  }

  /// A keyboard-browsable list: arrow keys move the selection and each selection applies at once.
  private func optionList(
    title: String, description: String, options: [String],
    selectedIndex: @escaping (GlassLabSettings) -> Int,
    select: @escaping (inout GlassLabSettings, Int) -> Void,
    help: @escaping (Int) -> String
  ) -> NSView {
    let list = OptionList(options: options)
    let selectionHelp = helpLabel("")
    selectionHelp.preferredMaxLayoutWidth = 230
    list.onSelect = { [weak self] index in
      selectionHelp.stringValue = help(index)
      self?.lab.update { select(&$0, index) }
    }
    syncs.append { [weak self, weak list] in
      guard let self else { return }
      let index = selectedIndex(lab.settings)
      list?.select(index)
      selectionHelp.stringValue = help(index)
    }

    let descriptionLabel = helpLabel(description)
    descriptionLabel.preferredMaxLayoutWidth = 230
    let column = NSStackView(views: [rowTitle(title), descriptionLabel, list, selectionHelp])
    column.orientation = .vertical
    column.alignment = .leading
    column.spacing = 6
    list.widthAnchor.constraint(equalTo: column.widthAnchor).isActive = true
    return column
  }

  private func checkbox(_ keyPath: WritableKeyPath<GlassLabSettings, Bool>) -> NSButton {
    let button = NSButton(checkboxWithTitle: "", target: nil, action: nil)
    bind(button) { [weak self] sender in
      self?.lab.update { $0[keyPath: keyPath] = (sender as! NSButton).state == .on }
    }
    syncs.append { [weak self, weak button] in
      guard let self else { return }
      button?.state = lab.settings[keyPath: keyPath] ? .on : .off
    }
    return button
  }

  private func segments(
    _ options: [(value: Int, name: String)], _ keyPath: WritableKeyPath<GlassLabSettings, Int>,
    help: [Int: String]
  ) -> NSSegmentedControl {
    let control = NSSegmentedControl(
      labels: options.map { "\($0.value) \($0.name)" }, trackingMode: .selectOne, target: nil,
      action: nil)
    control.controlSize = .small
    for (segment, option) in options.enumerated() {
      control.setToolTip(help[option.value], forSegment: segment)
    }
    bind(control) { [weak self] sender in
      let value = options[(sender as! NSSegmentedControl).selectedSegment].value
      self?.lab.update { $0[keyPath: keyPath] = value }
    }
    syncs.append { [weak self, weak control] in
      guard let self else { return }
      let current = lab.settings[keyPath: keyPath]
      control?.selectedSegment = options.firstIndex { $0.value == current } ?? -1
    }
    return control
  }

  private func slider(
    _ keyPath: WritableKeyPath<GlassLabSettings, Double>, range: ClosedRange<Double>,
    format: String
  ) -> NSView {
    let slider = NSSlider(
      value: 0, minValue: range.lowerBound, maxValue: range.upperBound, target: nil, action: nil)
    slider.isContinuous = true
    let value = NSTextField(labelWithString: "")
    value.font = .monospacedDigitSystemFont(ofSize: NSFont.smallSystemFontSize, weight: .regular)
    value.setContentHuggingPriority(.required, for: .horizontal)
    bind(slider) { [weak self] sender in
      let number = (sender as! NSSlider).doubleValue
      value.stringValue = String(format: format, number)
      self?.lab.update { $0[keyPath: keyPath] = number }
    }
    syncs.append { [weak self, weak slider] in
      guard let self else { return }
      let number = lab.settings[keyPath: keyPath]
      slider?.doubleValue = number
      value.stringValue = String(format: format, number)
    }
    let stack = NSStackView(views: [slider, value])
    slider.widthAnchor.constraint(greaterThanOrEqualToConstant: 150).isActive = true
    return stack
  }

  private func customShadowControls() -> NSView {
    let stack = NSStackView(views: [
      checkbox(\.customShadow),
      slider(\.shadowOpacity, range: 0...1, format: "%.2f"),
      slider(\.shadowRadius, range: 0...80, format: "%.0f"),
      slider(\.shadowOffsetY, range: -40...40, format: "%.0f"),
    ])
    stack.orientation = .vertical
    stack.alignment = .leading
    return stack
  }

  /// A slider for one `glassBackground` input; it shows AppKit’s value until moved.
  private func filterSlider(_ key: String, range: ClosedRange<Double>) -> NSView {
    let slider = NSSlider(
      value: 0, minValue: range.lowerBound, maxValue: range.upperBound, target: nil, action: nil)
    slider.isContinuous = true
    slider.widthAnchor.constraint(greaterThanOrEqualToConstant: 150).isActive = true
    let value = NSTextField(labelWithString: "")
    value.font = .monospacedDigitSystemFont(ofSize: NSFont.smallSystemFontSize, weight: .regular)
    value.setContentHuggingPriority(.required, for: .horizontal)
    bind(slider) { [weak self] sender in
      let number = (sender as! NSSlider).doubleValue
      value.stringValue = String(format: "%.2f", number)
      self?.lab.update { $0.filterInputs[key] = number }
    }
    syncs.append { [weak self, weak slider] in
      guard let self else { return }
      guard let number = lab.settings.filterInputs[key] ?? lab.liveFilterValue(key) else {
        value.stringValue = "–"
        return
      }
      slider?.doubleValue = number
      value.stringValue = String(format: "%.2f", number)
    }
    return NSStackView(views: [slider, value])
  }

  private func tintControls() -> NSView {
    colorControls(\.tintHex, defaultColor: NSColor.black.withAlphaComponent(0.3))
  }

  private func fillControls() -> NSView {
    let placement = segments(
      [(0, "behind"), (1, "inside")], \.fillPlacement,
      help: [0: "Under the glass, which bends it.", 1: "Over the glass material, under the content."])
    return NSStackView(views: [
      colorControls(\.fillHex, defaultColor: NSColor.black.withAlphaComponent(0.35)), placement,
    ])
  }

  /// A checkbox that turns the color on, a well that picks it and a slider for its opacity. The
  /// well’s own swatch picker has no opacity control, so the slider owns the alpha.
  private func colorControls(
    _ keyPath: WritableKeyPath<GlassLabSettings, String?>, defaultColor: NSColor
  ) -> NSView {
    let enabled = NSButton(checkboxWithTitle: "", target: nil, action: nil)
    let well = NSColorWell(style: .minimal)
    let opacity = NSSlider(value: 0, minValue: 0, maxValue: 1, target: nil, action: nil)
    opacity.isContinuous = true
    opacity.widthAnchor.constraint(greaterThanOrEqualToConstant: 100).isActive = true
    let opacityLabel = NSTextField(labelWithString: "")
    opacityLabel.font = .monospacedDigitSystemFont(ofSize: NSFont.smallSystemFontSize, weight: .regular)
    opacityLabel.setContentHuggingPriority(.required, for: .horizontal)

    let apply: () -> Void = { [weak self, weak enabled, weak well, weak opacity] in
      guard let well, let opacity else { return }
      opacityLabel.stringValue = String(format: "%.2f", opacity.doubleValue)
      let hex =
        enabled?.state == .on
        ? well.color.withAlphaComponent(opacity.doubleValue).glassLabHex : nil
      self?.lab.update { $0[keyPath: keyPath] = hex }
    }
    bind(enabled) { _ in apply() }
    bind(well) { _ in apply() }
    bind(opacity) { _ in apply() }
    syncs.append { [weak self, weak enabled, weak well, weak opacity] in
      guard let self else { return }
      let color = lab.settings[keyPath: keyPath].flatMap(NSColor.init(glassLabHex:))
      let shown = color ?? defaultColor
      enabled?.state = color == nil ? .off : .on
      well?.color = shown.withAlphaComponent(1)
      opacity?.doubleValue = shown.alphaComponent
      opacityLabel.stringValue = String(format: "%.2f", shown.alphaComponent)
    }
    return NSStackView(views: [enabled, well, opacity, opacityLabel])
  }
}

/// Single-column list whose selection is the value. `NSTableView` provides the arrow-key and
/// type-to-select navigation.
private final class OptionList: NSScrollView, NSTableViewDataSource, NSTableViewDelegate {
  var onSelect: ((Int) -> Void)?

  private let options: [String]
  private let table = NSTableView()
  private var isSyncing = false

  init(options: [String], visibleRows: Int = 10) {
    self.options = options
    super.init(frame: .zero)

    table.addTableColumn(NSTableColumn(identifier: NSUserInterfaceItemIdentifier("option")))
    table.headerView = nil
    table.rowHeight = 20
    table.style = .plain
    table.allowsEmptySelection = false
    table.dataSource = self
    table.delegate = self

    documentView = table
    hasVerticalScroller = true
    borderType = .bezelBorder
    heightAnchor.constraint(equalToConstant: CGFloat(visibleRows) * table.rowHeight + 4)
      .isActive = true
  }

  required init?(coder: NSCoder) {
    fatalError("init(coder:) is not supported")
  }

  func select(_ index: Int) {
    isSyncing = true
    table.selectRowIndexes(IndexSet(integer: index), byExtendingSelection: false)
    table.scrollRowToVisible(index)
    isSyncing = false
  }

  func numberOfRows(in tableView: NSTableView) -> Int {
    options.count
  }

  func tableView(_ tableView: NSTableView, viewFor tableColumn: NSTableColumn?, row: Int) -> NSView? {
    let identifier = NSUserInterfaceItemIdentifier("optionCell")
    let label =
      tableView.makeView(withIdentifier: identifier, owner: nil) as? NSTextField
      ?? {
        let label = NSTextField(labelWithString: "")
        label.identifier = identifier
        label.font = .monospacedSystemFont(ofSize: NSFont.smallSystemFontSize, weight: .regular)
        return label
      }()
    label.stringValue = options[row]
    return label
  }

  func tableView(_ tableView: NSTableView, typeSelectStringFor tableColumn: NSTableColumn?, row: Int)
    -> String?
  {
    options[row]
  }

  func tableViewSelectionDidChange(_ notification: Notification) {
    guard !isSyncing, table.selectedRow >= 0 else { return }
    onSelect?(table.selectedRow)
  }
}

/// Stand-in for Sol’s panel: the same size and the same kind of content, drawn with whichever
/// background Glass Lab selects. Drag it by its background to try it over other content.
final class GlassLabPreviewWindow: NSWindow {
  private let root = NSView()
  private let sample = GlassLabSampleView()
  private let effectView = NSVisualEffectView()
  private let fillBehind = ShapeFillView()
  private let fillInside = ShapeFillView()
  private let shadowView = NSView()
  private var background: NSView?

  /// Transparent space around the glass, so a custom shadow is not cut off at the window edge.
  private static let margin: CGFloat = 60

  init() {
    super.init(
      contentRect: NSRect(x: 0, y: 0, width: 700 + Self.margin * 2, height: 450 + Self.margin * 2),
      styleMask: [.borderless, .fullSizeContentView],
      backing: .buffered,
      defer: false
    )
    isOpaque = false
    backgroundColor = .clear
    level = .floating
    isMovableByWindowBackground = true
    isReleasedWhenClosed = false
    titleVisibility = .hidden
    titlebarAppearsTransparent = true
    collectionBehavior.insert(.canJoinAllSpaces)

    // The material Sol’s panel uses today, shown when glass is off.
    effectView.material = .headerView
    effectView.blendingMode = .behindWindow
    effectView.state = .active

    sample.wantsLayer = true
    sample.autoresizingMask = [.width, .height]
    for fill in [fillBehind, fillInside] {
      fill.autoresizingMask = [.width, .height]
    }
    shadowView.wantsLayer = true
    shadowView.autoresizingMask = [.width, .height]
    root.addSubview(shadowView)
    root.addSubview(fillBehind)
    sample.addSubview(fillInside, positioned: .below, relativeTo: nil)
    contentView = root
    shadowView.frame = glassFrame
    fillBehind.frame = glassFrame
    center()
  }

  private var glassFrame: NSRect {
    root.bounds.insetBy(dx: Self.margin, dy: Self.margin)
  }

  /// A layer shadow in the glass shape. Nil removes it.
  func setShadow(_ shadow: (opacity: Double, radius: Double, offsetY: Double)?) {
    guard let layer = shadowView.layer else { return }
    layer.shadowColor = NSColor.black.cgColor
    layer.shadowOpacity = Float(shadow?.opacity ?? 0)
    layer.shadowRadius = shadow?.radius ?? 0
    layer.shadowOffset = CGSize(width: 0, height: shadow?.offsetY ?? 0)
    layer.shadowPath = CGPath(
      roundedRect: shadowView.bounds, cornerWidth: fillBehind.cornerRadius,
      cornerHeight: fillBehind.cornerRadius, transform: nil)
  }

  /// Puts the sample content in `glass`, or back on Sol’s current material when nil.
  @available(macOS 26, *)
  func setBackground(_ glass: NSGlassEffectView?) {
    let next: NSView = glass ?? effectView
    guard background !== next else { return }

    background?.removeFromSuperview()
    sample.removeFromSuperview()
    (background as? NSGlassEffectView)?.contentView = nil
    if let glass {
      glass.contentView = sample
    } else {
      effectView.addSubview(sample)
    }
    next.frame = glassFrame
    next.autoresizingMask = [.width, .height]
    root.addSubview(next, positioned: .above, relativeTo: fillBehind)
    sample.frame = next.bounds
    fillInside.frame = sample.bounds
    background = next
  }

  /// Draws `color` in the glass shape, either under the glass, which then bends it like any other
  /// background, or inside it, between the glass material and the content. Nil removes it.
  func setFill(_ color: NSColor?, insideGlass: Bool) {
    fillBehind.color = insideGlass ? nil : color
    fillInside.color = insideGlass ? color : nil
  }

  func setTitled(_ titled: Bool) {
    if titled {
      styleMask.insert(.titled)
    } else {
      styleMask.remove(.titled)
    }
  }

  /// Clips the sample to the glass shape, as Sol’s content would need to be.
  func setContentCornerRadius(_ radius: CGFloat) {
    fillBehind.cornerRadius = radius
    fillInside.cornerRadius = radius
    guard let layer = sample.layer else { return }
    layer.cornerRadius = radius
    layer.cornerCurve = .continuous
    layer.masksToBounds = radius > 0
  }
}

/// A rounded fill. Drawing resolves dynamic colors against the current appearance.
private final class ShapeFillView: NSView {
  var color: NSColor? {
    didSet { needsDisplay = true }
  }
  var cornerRadius: CGFloat = 0 {
    didSet { needsDisplay = true }
  }

  override func draw(_ dirtyRect: NSRect) {
    guard let color else { return }
    color.setFill()
    NSBezierPath(roundedRect: bounds, xRadius: cornerRadius, yRadius: cornerRadius).fill()
  }
}

/// Static content shaped like Sol’s search results: a query line and a list of apps with their
/// real icons, the first one selected.
private final class GlassLabSampleView: NSView {
  private static let apps = [
    ("Safari", "/Applications/Safari.app"),
    ("Terminal", "/System/Applications/Utilities/Terminal.app"),
    ("System Settings", "/System/Applications/System Settings.app"),
    ("Finder", "/System/Library/CoreServices/Finder.app"),
    ("Notes", "/System/Applications/Notes.app"),
    ("Calendar", "/System/Applications/Calendar.app"),
  ]

  override init(frame frameRect: NSRect) {
    super.init(frame: frameRect)

    let query = NSTextField(labelWithString: "Search your mac…")
    query.font = .systemFont(ofSize: 22)
    query.textColor = .secondaryLabelColor

    let separator = NSBox()
    separator.boxType = .separator

    var rows: [NSView] = []
    for (index, (name, path)) in Self.apps.enumerated() {
      rows.append(row(name: name, path: path, selected: index == 0))
    }
    let list = NSStackView(views: rows)
    list.orientation = .vertical
    list.spacing = 2

    let stack = NSStackView(views: [query, separator, list])
    stack.orientation = .vertical
    stack.alignment = .leading
    stack.spacing = 12
    stack.edgeInsets = NSEdgeInsets(top: 18, left: 18, bottom: 18, right: 18)
    stack.translatesAutoresizingMaskIntoConstraints = false
    addSubview(stack)
    NSLayoutConstraint.activate([
      stack.topAnchor.constraint(equalTo: topAnchor),
      stack.leadingAnchor.constraint(equalTo: leadingAnchor),
      stack.trailingAnchor.constraint(equalTo: trailingAnchor),
      separator.widthAnchor.constraint(equalTo: stack.widthAnchor, constant: -36),
      list.widthAnchor.constraint(equalTo: stack.widthAnchor, constant: -36),
    ])
  }

  required init?(coder: NSCoder) {
    fatalError("init(coder:) is not supported")
  }

  private func row(name: String, path: String, selected: Bool) -> NSView {
    let icon = NSImageView(image: NSWorkspace.shared.icon(forFile: path))
    icon.translatesAutoresizingMaskIntoConstraints = false
    icon.widthAnchor.constraint(equalToConstant: 28).isActive = true
    icon.heightAnchor.constraint(equalToConstant: 28).isActive = true

    let title = NSTextField(labelWithString: name)
    title.font = .systemFont(ofSize: 15)
    let kind = NSTextField(labelWithString: "Application")
    kind.font = .systemFont(ofSize: 12)
    kind.textColor = .secondaryLabelColor

    let content = NSStackView(views: [icon, title, NSView(), kind])
    content.orientation = .horizontal
    content.spacing = 10
    content.edgeInsets = NSEdgeInsets(top: 6, left: 10, bottom: 6, right: 12)
    content.translatesAutoresizingMaskIntoConstraints = false

    let row = SampleRowView()
    row.isSelected = selected
    row.addSubview(content)
    NSLayoutConstraint.activate([
      content.topAnchor.constraint(equalTo: row.topAnchor),
      content.bottomAnchor.constraint(equalTo: row.bottomAnchor),
      content.leadingAnchor.constraint(equalTo: row.leadingAnchor),
      content.trailingAnchor.constraint(equalTo: row.trailingAnchor),
    ])
    return row
  }
}

/// Draws the selected row’s rounded fill. Drawing resolves the dynamic color against the current
/// appearance, so the fill follows _adaptiveAppearance flips.
private final class SampleRowView: NSView {
  var isSelected = false

  override func draw(_ dirtyRect: NSRect) {
    guard isSelected else { return }
    NSColor.labelColor.withAlphaComponent(0.12).setFill()
    NSBezierPath(roundedRect: bounds, xRadius: 8, yRadius: 8).fill()
  }
}

private final class FlippedView: NSView {
  override var isFlipped: Bool { true }
}

private final class ClosureTarget: NSObject {
  private let handler: (NSControl) -> Void

  init(_ handler: @escaping (NSControl) -> Void) {
    self.handler = handler
  }

  @objc func fire(_ sender: NSControl) {
    handler(sender)
  }
}

import Cocoa

struct FontHelper {
  static func getAvailableFontFamilies() -> [String] {
    return NSFontManager.shared.availableFontFamilies
  }
}

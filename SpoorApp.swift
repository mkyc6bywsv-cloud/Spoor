import SwiftUI
import SwiftData

/// Change this single value to rename the product throughout app chrome.
enum SpoorConfiguration {
    static let appName = "Spoor"
}

@main
struct SpoorApp: App {
    var body: some Scene {
        WindowGroup {
            RootTabView()
        }
        .modelContainer(for: [StoredDaySummary.self])
    }
}

@Model
final class StoredDaySummary {
    @Attribute(.unique) var dayKey: String
    var date: Date
    var moodRawValue: String?
    var moodNote: String?

    init(date: Date, mood: String? = nil, moodNote: String? = nil) {
        self.date = date
        self.dayKey = Calendar.current.startOfDay(for: date).formatted(.iso8601.year().month().day())
        self.moodRawValue = mood
        self.moodNote = moodNote
    }
}

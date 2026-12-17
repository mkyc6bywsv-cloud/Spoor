import SwiftUI

struct RootTabView: View {
    @State private var selectedTab = 0
    @State private var showingSettings = false

    var body: some View {
        TabView(selection: $selectedTab) {
            TodayView().tabItem { Label("Today", systemImage: "sun.max") }.tag(0)
            LookBackView().tabItem { Label("Look back", systemImage: "clock.arrow.circlepath") }.tag(1)
            InsightsView().tabItem { Label("Insights", systemImage: "chart.xyaxis.line") }.tag(2)
            YearView().tabItem { Label("Year", systemImage: "calendar") }.tag(3)
        }
        .tint(.teal)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { showingSettings = true } label: { Image(systemName: "person.crop.circle") }
                    .accessibilityLabel("Settings")
            }
        }
        .sheet(isPresented: $showingSettings) { NavigationStack { SettingsView() }.presentationDetents([.medium, .large]) }
    }
}

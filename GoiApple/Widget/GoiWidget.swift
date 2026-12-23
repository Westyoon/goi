import Foundation
import SwiftUI
import WidgetKit
import AppIntents

struct NextRecord: AppIntent {
    static var title: LocalizedStringResource = "다음 기록"
    static var openAppWhenRun: Bool = false
    @Parameter(title:"날짜") var dayKey: String
    @Parameter(title:"다음 순서") var nextPage: Int
    init() {}
    init(day:Date,page:Int) {
        dayKey = Diary.key(day)
        nextPage = page
    }
    func perform() async throws -> some IntentResult {
        if dayKey == Diary.key(Date()) {
            UserDefaults.standard.set(dayKey,forKey:"selectedDay")
            UserDefaults.standard.set(nextPage,forKey:"selectedPage")
        }
        WidgetCenter.shared.reloadTimelines(ofKind:"GoiDay")
        return .result()
    }
}
struct LeafEntry: TimelineEntry {
    let date: Date
    let events: [Record]
    let page: Int
    init(date:Date,all:[Record],preview:Bool = false) {
        self.date = date
        let items = Diary.records(all,date)
        events = items
        let prefs = UserDefaults.standard
        let requested = !preview && prefs.string(forKey:"selectedDay") == Diary.key(date) ? prefs.integer(forKey:"selectedPage") : 0
        page = items.indices.contains(requested) ? requested : 0
    }
}
struct Provider: TimelineProvider {
    func placeholder(in context:Context) -> LeafEntry {
        LeafEntry(date:Diary.calendar.date(from:DateComponents(year:2027,month:1,day:26))!,all:Diary.bundled,preview:true)
    }
    func getSnapshot(in context:Context,completion:@escaping (LeafEntry)->Void) {
        completion(context.isPreview ? placeholder(in:context) : LeafEntry(date:Date(),all:Diary.cached()))
    }
    func getTimeline(in context:Context,completion:@escaping (Timeline<LeafEntry>)->Void) {
        let now = Date()
        let start = Diary.calendar.startOfDay(for:now)
        let dates = [now] + (1...7).compactMap { Diary.calendar.date(byAdding:.day,value:$0,to:start) }
        let cached = Diary.cached()
        func finish(_ all:[Record]) {
            completion(Timeline(entries:dates.map { LeafEntry(date:$0,all:all) },policy:.after(now.addingTimeInterval(21600))))
        }
        if let changed = try? Diary.file.resourceValues(forKeys:[.contentModificationDateKey]).contentModificationDate,
           now.timeIntervalSince(changed) < 18000 {
            finish(cached)
        } else {
            Task { let latest = await Diary.load(); finish(latest) }
        }
    }
}
struct LeafWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: LeafEntry
    @ViewBuilder var switcher: some View {
        if entry.events.count > 1 {
            Button(intent:NextRecord(day:entry.date,page:(entry.page+1)%entry.events.count)) {
                HStack(spacing:4) {
                    Text("\(entry.page+1) / \(entry.events.count)").font(.caption2)
                    Image(systemName:"chevron.right").font(.caption2)
                }.foregroundStyle(Color.paper).padding(.horizontal,8).padding(.vertical,5)
                    .background(Color.ink,in:Capsule())
            }.buttonStyle(.plain).accessibilityLabel("다음 기록")
        }
    }
    var body: some View {
        let items = entry.events
        let day = entry.date
        let dateSize: CGFloat = family == .systemSmall ? 42 : (family == .systemMedium ? 52 : 64)
        let dateHeader = DateLeaf(day:day,records:items,size:dateSize)
            .frame(width:family == .systemMedium ? 88 : nil)
        Group {
            if items.isEmpty {
                VStack(spacing:family == .systemLarge ? 12 : 6) {
                    dateHeader
                    Rectangle().fill(Color.ink.opacity(0.2)).frame(width:dateSize * 0.85,height:1)
                    Text("古 李").font(.diary(dateSize * 0.28,bold:true))
                }
            } else if family == .systemSmall {
                VStack(spacing:4) {
                    dateHeader
                    Text(items[entry.page].shortTitle ?? items[entry.page].monthLabel)
                        .font(.diary(14,bold:true)).lineLimit(1).minimumScaleFactor(0.55)
                    switcher
                }
            } else if family == .systemMedium {
                HStack(spacing:10) {
                    VStack(spacing:4) {
                        dateHeader
                        switcher
                    }.frame(width:88)
                    Rectangle().fill(Color.ink.opacity(0.2)).frame(width:1).padding(.vertical,6)
                    Quote(record:items[entry.page],day:day,size:15,compact:true).frame(maxWidth:.infinity)
                }
            } else {
                VStack(spacing:9) {
                    dateHeader
                    Rectangle().fill(Color.ink.opacity(0.2)).frame(width:56,height:1)
                    Quote(record:items[entry.page],day:day,size:18,compact:true)
                    switcher
                }
            }
        }
        .foregroundStyle(Color.ink)
        .containerBackground(for:.widget) { Color.paper }
        .widgetURL(Diary.url(day,entry.page))
    }
}
@main
struct GoiWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind:"GoiDay",provider:Provider()) { entry in
            LeafWidgetView(entry:entry)
        }
        .configurationDisplayName("古李 일력")
        .description("한국 날짜로 만나는 구리와 이세돌의 기록")
        .supportedFamilies([.systemSmall,.systemMedium,.systemLarge])
    }
}

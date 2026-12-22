import SwiftUI
import Combine

@main
struct GoiApp: App {
    var body: some Scene {
        WindowGroup {
            DiaryView()
                .environment(\.timeZone, Diary.calendar.timeZone)
                .environment(\.locale, Locale(identifier:"ko_KR"))
                #if os(macOS)
                .frame(minWidth:320,minHeight:390)
                #endif
        }
        #if os(macOS)
        .defaultSize(width:410,height:590)
        #endif
    }
}
struct DiaryView: View {
    @State private var day = Date()
    @State private var page = 0
    @State private var all = Diary.cached()
    @State private var followToday = true
    @Environment(\.scenePhase) private var phase
    private let tick = Timer.publish(every:30,on:.main,in:.common).autoconnect()
    private func select(_ date:Date) {
        day = date
        followToday = Diary.key(day) == Diary.key(Date())
        page = 0
    }
    private func step(_ delta:Int) {
        if let date = Diary.calendar.date(byAdding:.day,value:delta,to:day) { select(date) }
    }
    var body: some View {
        let entries = Diary.records(all,day)
        let index = entries.indices.contains(page) ? page : 0
        VStack(spacing:0) {
            HStack {
                Text("古李").font(.diary(24,chinese:true))
                Spacer()
                DatePicker("날짜",selection:Binding(get:{ day },set:{ select($0) }),displayedComponents:.date)
                    .labelsHidden().fixedSize()
                Button("오늘"){ select(Date()) }.foregroundStyle(Color.seal)
            }.padding()
            ScrollView {
                VStack(spacing:18) {
                    HStack(spacing:24) {
                        Button { step(-1) } label:{ Image(systemName:"chevron.left").frame(width:40,height:44) }.accessibilityLabel("전날")
                        DateLeaf(day:day,records:entries,size:88)
                        Button { step(1) } label:{ Image(systemName:"chevron.right").frame(width:40,height:44) }.accessibilityLabel("다음 날")
                    }
                    Rectangle().fill(Color.ink.opacity(0.2)).frame(width:60,height:1)
                    if entries.count > 1 {
                        HStack(spacing:2) {
                            ForEach(entries.indices,id:\.self) { i in
                                Button { page = i } label: {
                                    Text(entries[i].label).font(.diary(13)).lineLimit(1).minimumScaleFactor(0.66)
                                        .padding(.horizontal,9).padding(.vertical,10)
                                        .foregroundStyle(i == index ? Color.paper : Color.ink)
                                        .background(i == index ? Color.ink : Color.clear,in:Capsule())
                                }
                            }
                        }
                    }
                    if !entries.isEmpty {
                        Quote(record:entries[index],day:day,size:22).frame(maxWidth:480)
                        if let note = entries[index].milestone { Text(note).font(.diary(14)) }
                    }
                }.padding().frame(maxWidth:.infinity)
            }
            HStack(spacing:24) {
                Link("월력 ↗",destination:Diary.url(day,index,month:true))
                Link(entries.isEmpty || entries[index].match == nil ? "웹 일력 ↗" : "기보 보기 ↗",destination:Diary.url(day,index))
            }.font(.diary(15)).padding()
        }.buttonStyle(.plain).foregroundStyle(Color.ink).tint(Color.seal).background(Color.paper.ignoresSafeArea())
         .preferredColorScheme(.light)
         .onReceive(tick) { now in
             if followToday && Diary.key(now) != Diary.key(day) { select(now) }
         }
         .task(id:phase) {
             if phase == .active {
                 if followToday && Diary.key(Date()) != Diary.key(day) { select(Date()) }
                 all = await Diary.load()
             }
         }
    }
}

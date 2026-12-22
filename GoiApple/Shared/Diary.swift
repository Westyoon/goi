import Foundation
import SwiftUI
import CoreText

struct Record: Decodable {
    struct Match: Decodable { let number: Int }
    let date, title, type, monthLabel: String
    let original, translation, speaker, line, shortTitle, milestone: String?
    let match: Match?
    var text: String {
        if let translation {
            if original == nil && speaker != nil { return "“" + translation + "”" }
            return translation
        }
        return line ?? shortTitle ?? title
    }
    var label: String {
        let year = String(date.prefix(4))
        if let match, !monthLabel.hasPrefix("10번기 ") { return "\(year) · \(match.number)국" }
        if match == nil, let speaker { return year + " · " + speaker }
        return year + " · " + monthLabel
    }
    func anniversary(_ day: Date) -> String {
        let years = Diary.calendar.component(.year, from: day) - (Int(date.prefix(4)) ?? 0)
        let suffix = years == 0 ? "오늘" : "\(years)" + (type == "생일" ? "번째 생일" : "주년")
        return date.replacingOccurrences(of: "-", with: ".") + " · " + suffix
    }
}

enum Diary {
    static let base = "https://westyoon.github.io/goi/"
    static let calendar: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "Asia/Seoul")!
        return c
    }()
    static func key(_ date: Date) -> String {
        let c = calendar.dateComponents([.year,.month,.day], from: date)
        return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!)
    }
    static func url(_ date: Date, _ page: Int, month: Bool = false) -> URL {
        URL(string: base + "?date=" + key(date) + "&page=\(page+1)&lang=ko&view=" + (month ? "month" : "day"))!
    }
    static func records(_ all: [Record], _ day: Date) -> [Record] {
        let d = key(day)
        return all.filter { $0.date <= d && $0.date.suffix(5) == d.suffix(5) }.sorted {
            if $0.date != $1.date { return $0.date < $1.date }
            return ($0.match?.number ?? 100) < ($1.match?.number ?? 100)
        }
    }
    static let bundled: [Record] = {
        guard let url = Bundle.main.url(forResource:"events", withExtension:"json"),
              let data = try? Data(contentsOf:url) else { return [] }
        return decode(data) ?? []
    }()
    static func decode(_ data: Data) -> [Record]? {
        guard data.count < 1_000_000, let list = try? JSONDecoder().decode([Record].self, from:data),
              !list.isEmpty, list.allSatisfy({ $0.date.count == 10 && !$0.title.isEmpty }) else { return nil }
        return list
    }
    static var file: URL {
        FileManager.default.urls(for:.cachesDirectory, in:.userDomainMask)[0].appendingPathComponent("goi-events.json")
    }
    static func cached() -> [Record] {
        if let data = try? Data(contentsOf:file), let result = decode(data) { return result }
        return bundled
    }
    static func load() async -> [Record] {
        let request = URLRequest(url:URL(string:base+"events.json")!,timeoutInterval:5)
        if let (data,response) = try? await URLSession.shared.data(for:request),
           (response as? HTTPURLResponse)?.statusCode == 200, let list = decode(data) {
            try? FileManager.default.createDirectory(at:file.deletingLastPathComponent(), withIntermediateDirectories:true)
            try? data.write(to:file,options:.atomic)
            return list
        }
        return cached()
    }
    static let fonts: Void = {
        for name in ["kr.otf","heavy.ttf","sc-black.ttf"] {
            if let url = Bundle.main.url(forResource:name,withExtension:nil) {
                CTFontManagerRegisterFontsForURL(url as CFURL,.process,nil)
            }
        }
    }()
}
extension Color {
    static let paper = Color(red:0.969,green:0.961,blue:0.933)
    static let ink = Color(red:0.137,green:0.192,blue:0.173)
    static let seal = Color(red:0.68,green:0.27,blue:0.18)
}
extension Font {
    static func diary(_ size: CGFloat, bold: Bool = false, chinese: Bool = false) -> Font {
        _ = Diary.fonts
        return .custom(chinese ? "NotoSerifSC-Black" : bold ? "NotoSerifKR-Black" : "NotoSerifCJKkr-Regular",fixedSize:size)
    }
}
struct DateLeaf: View {
    let day: Date
    let records: [Record]
    let size: CGFloat
    var body: some View {
        let c = Diary.calendar.dateComponents([.year,.month,.day,.weekday], from:day)
        VStack(spacing:size * 0.075) {
            Text(verbatim:"\(c.year!)년 \(c.month!)월").font(.diary(size * 0.225))
            HStack(spacing:size * 0.09) {
                Text(String(c.day!)).font(.diary(size))
                Text(["일","월","화","수","목","금","토"][c.weekday!-1])
                    .font(.diary(size * 0.2,bold:true)).padding(.horizontal,5).padding(.vertical,7)
                    .foregroundStyle(Color.paper).background(Color.seal,in:RoundedRectangle(cornerRadius:2))
            }
            HStack(spacing:4) {
                ForEach(records.indices,id: \.self) { i in
                    Circle().fill(records[i].type == "대국" ? Color.white : Color.ink)
                        .overlay(Circle().stroke(Color.ink,lineWidth:0.9)).frame(width:7,height:7)
                }
            }
        }.foregroundStyle(Color.ink).minimumScaleFactor(0.65).lineLimit(1)
    }
}
struct Quote: View {
    let record: Record
    let day: Date
    let size: CGFloat
    var compact = false
    var body: some View {
        VStack(spacing:size * 0.35) {
            Text(record.anniversary(day)).font(.diary(size * 0.71)).foregroundStyle(Color.seal).lineLimit(1)
            if let original = record.original {
                Text("“" + original + "”").font(.diary(size * 1.08,chinese:true)).lineLimit(compact ? 2 : nil)
            }
            Text(record.text.replacingOccurrences(of:"정이 깊으면 예부터 이별에 가슴 아픈 법",with:"정이 깊으면 예부터\n이별에 가슴 아픈 법"))
                .font(.diary(size,bold:true)).lineLimit(compact ? 3 : nil)
            if let name = record.speaker {
                Text(name).font(.diary(size * 0.7)).foregroundStyle(Color.ink.opacity(0.72))
            }
        }.foregroundStyle(Color.ink).multilineTextAlignment(.center).minimumScaleFactor(0.67)
    }
}

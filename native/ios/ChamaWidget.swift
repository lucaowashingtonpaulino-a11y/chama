// Vai no target da Widget Extension "ChamaWidget". Tela inicial (pequeno e médio) e tela de bloqueio.
// Calcula os dias a partir da data salva e agenda uma atualização a cada meia-noite.
import SwiftUI
import WidgetKit

struct ChamaData: Decodable {
    let start: Double, startedAt: Double, perDay: Double, used: Double
    let inf: String, mascot: String
    let stages: [[Stage]], goals: [Int]

    enum Stage: Decodable {
        case n(Double), s(String)
        init(from d: Decoder) throws {
            let c = try d.singleValueContainer()
            if let v = try? c.decode(Double.self) { self = .n(v) } else { self = .s(try c.decode(String.self)) }
        }
        var num: Double { if case .n(let v) = self { return v }; return 0 }
        var str: String { if case .s(let v) = self { return v }; return "" }
    }

    static func load() -> ChamaData? {
        guard let raw = UserDefaults(suiteName: "group.org.chama.app")?.string(forKey: "data"),
              let json = raw.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(ChamaData.self, from: json)
    }

    func days(at date: Date) -> Int { max(0, Int((date.timeIntervalSince1970 * 1000 - start) / 86_400_000)) }
    func stage(_ days: Int) -> [Stage] { stages.last { Double(days) >= $0[0].num } ?? stages[0] }
    func money(at date: Date) -> Double { max(0, (date.timeIntervalSince1970 * 1000 - startedAt) / 86_400_000 * perDay - used) }
}

struct Entry: TimelineEntry { let date: Date; let data: ChamaData? }

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> Entry { Entry(date: .now, data: nil) }
    func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) { completion(Entry(date: .now, data: ChamaData.load())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let data = ChamaData.load()
        let cal = Calendar.current
        // Uma entrada agora e uma em cada uma das próximas 7 meias-noites.
        var entries = [Entry(date: .now, data: data)]
        for i in 1...7 { if let d = cal.date(byAdding: .day, value: i, to: cal.startOfDay(for: .now)) { entries.append(Entry(date: d, data: data)) } }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

extension Color {
    init(hex: String) {
        let v = UInt64(hex.dropFirst(), radix: 16) ?? 0xFF7A1A
        self.init(red: Double((v >> 16) & 0xFF) / 255, green: Double((v >> 8) & 0xFF) / 255, blue: Double(v & 0xFF) / 255)
    }
}

struct ChamaWidgetView: View {
    @Environment(\.widgetFamily) var family
    let entry: Entry

    var body: some View {
        if let d = entry.data {
            let days = d.days(at: entry.date), st = d.stage(days)
            let next = d.goals.first { $0 > days }
            let money = d.money(at: entry.date).formatted(.currency(code: "BRL").locale(Locale(identifier: "pt_BR")))
            switch family {
            case .accessoryCircular:
                VStack(spacing: 0) { Image(systemName: "flame.fill"); Text("\(days)").font(.headline) }
            case .accessoryRectangular:
                VStack(alignment: .leading) {
                    Label("\(days) dias sem \(d.inf)", systemImage: "flame.fill").font(.headline)
                    if let n = next { Text("Meta: \(n) dias · faltam \(n - days)") }
                }
            default:
                HStack(spacing: 14) {
                    VStack(spacing: 2) {
                        Image(systemName: "flame.fill").font(.system(size: 34))
                            .foregroundStyle(LinearGradient(colors: [Color(hex: st[3].str), Color(hex: st[2].str)], startPoint: .top, endPoint: .bottom))
                        Text("\(days)").font(.system(size: 36, weight: .bold, design: .rounded))
                        Text(days == 1 ? "dia sem \(d.inf)" : "dias sem \(d.inf)").font(.caption).multilineTextAlignment(.center)
                    }
                    if family == .systemMedium {
                        VStack(alignment: .leading, spacing: 6) {
                            Text(st[1].str).font(.caption).foregroundStyle(.secondary)
                            if let n = next { Text("Próxima meta: \(n) dias\nfaltam \(n - days)").font(.subheadline).foregroundStyle(.orange) }
                            Text("\(money) economizados").font(.subheadline).foregroundStyle(.green)
                        }
                    }
                }
            }
        } else {
            VStack { Image(systemName: "flame.fill").font(.largeTitle).foregroundStyle(.orange); Text("Abra o Chama para começar").font(.caption).multilineTextAlignment(.center) }
        }
    }
}

@main
struct ChamaWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "ChamaWidget", provider: Provider()) { entry in
            ChamaWidgetView(entry: entry).containerBackground(.fill.tertiary, for: .widget)
        }
        .configurationDisplayName("Chama")
        .description("Seu foguinho e seus dias sem o vício.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular])
    }
}

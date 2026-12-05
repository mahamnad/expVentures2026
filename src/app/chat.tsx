import { useState } from "react";
import { View } from "react-native";
import { AskAnon } from "../components/AskAnon";
import { RooBot } from "../components/RooBot";
import {
  Btn,
  Card,
  Chip,
  H,
  Input,
  P,
  Screen,
  Seg,
  Small,
} from "../components/UI";
import { CLINICIANS } from "../content";
import { useApp } from "../store";

function Doctors() {
  const app = useApp();
  const { c, user } = app;
  const [active, setActive] = useState<any>(null);
  const [share, setShare] = useState(true);
  const [text, setText] = useState("");
  const [threads, setThreads] = useState<Record<string, any[]>>({});
  const [booked, setBooked] = useState<string[]>([]);

  const send = () => {
    if (!text.trim()) return;
    const id = active.id;
    const mine = { from: "me", text };
    setThreads((t) => ({ ...t, [id]: [...(t[id] || []), mine] }));
    setText("");
    app.logLedger(
      `${user.name} messaged ${active.name}${share ? " (trackers shared)" : ""}`,
    );
    setTimeout(() => {
      const reply = {
        from: "doc",
        text: `Thanks ${user.name}. I've read your message${share ? " and your shared trackers" : ""}. ${active.id === "d3" ? "Please know you are not alone. " : ""}A member of the team will follow up within 30 minutes. If this becomes urgent, call 911.`,
      };
      setThreads((t) => ({ ...t, [id]: [...(t[id] || []), reply] }));
    }, 1200);
  };

  if (active) {
    return (
      <>
        <Btn
          kind="ghost"
          label="← All clinicians"
          onPress={() => setActive(null)}
        />
        <H style={{ marginTop: 10 }}>{active.name}</H>
        <Small style={{ marginBottom: 8 }}>
          {active.role} · {active.status}
        </Small>
        <Chip
          label="Share my trackers and insights with this clinician"
          selected={share}
          onPress={() => setShare(!share)}
        />
        {(threads[active.id] || []).map((m, i) => (
          <View
            key={i}
            style={{
              alignSelf: m.from === "me" ? "flex-end" : "flex-start",
              maxWidth: "88%",
              marginBottom: 8,
              backgroundColor: m.from === "me" ? c.primary : c.primarySoft,
              borderRadius: 16,
              padding: 12,
            }}
          >
            <P style={{ color: m.from === "me" ? c.onPrimary : c.text }}>
              {m.text}
            </P>
          </View>
        ))}
        <Input
          value={text}
          onChangeText={setText}
          placeholder="Write a message..."
          multiline
        />
        <Btn label="Send" onPress={send} disabled={!text.trim()} />
      </>
    );
  }

  return (
    <>
      <Card>
        <P>
          Message or book a virtual visit with a clinician. Your shared trackers
          help them see what you have been through without you having to
          remember it all.
        </P>
      </Card>
      {CLINICIANS.map((d) => (
        <Card key={d.id}>
          <H>{d.name}</H>
          <Small>{d.role}</Small>
          <P
            style={{
              color: d.status.startsWith("Online") ? c.green : c.text,
              marginTop: 4,
            }}
          >
            ● {d.status}
          </P>
          <View style={{ flexDirection: "row" }}>
            <Btn
              style={{ flex: 1, marginRight: 8 }}
              label="💬 Message"
              onPress={() => setActive(d)}
            />
            <Btn
              kind="ghost"
              style={{ flex: 1 }}
              label={booked.includes(d.id) ? "✔ Booked" : `📅 ${d.slot}`}
              onPress={() => {
                if (!booked.includes(d.id)) {
                  setBooked((b) => [...b, d.id]);
                  app.logLedger(
                    `${user.name} booked a virtual visit with ${d.name} (${d.slot})`,
                  );
                }
              }}
            />
          </View>
        </Card>
      ))}
      <Small>
        Fictional clinicians for the prototype. Real clinicians would be
        connected through your hospital or clinic.
      </Small>
    </>
  );
}

export default function Chat() {
  const { chatTab: tab, setChatTab: setTab } = useApp();
  return (
    <Screen
      title="Get support"
      sub="Ask Roo-bot, message a clinician, or ask anonymously."
    >
      <Seg
        value={tab}
        onChange={setTab}
        options={[
          { k: "bot", t: "🤖 Roo-bot" },
          { k: "doc", t: "👩‍⚕️ Clinicians" },
          { k: "anon", t: "🔒 Anonymous" },
        ]}
      />
      <View style={{ display: tab === "bot" ? "flex" : "none" }}>
        <RooBot />
      </View>
      <View style={{ display: tab === "doc" ? "flex" : "none" }}>
        <Doctors />
      </View>
      <View style={{ display: tab === "anon" ? "flex" : "none" }}>
        <AskAnon />
      </View>
    </Screen>
  );
}

export const key = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const parse = (s) => new Date(s + "T12:00:00");
export const shift = (s, n) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return key(d);
};
export const week = (s) =>
  Array.from({ length: 7 }, (_, i) =>
    shift(s, i - ((parse(s).getDay() + 6) % 7)),
  );
export const month = (s, n = 0) =>
  key(new Date(parse(s).getFullYear(), parse(s).getMonth() + n, 1, 12));
export const fmt = (s, opts = { day: "numeric", month: "long" }) =>
  parse(s).toLocaleDateString("pt-BR", opts);
export const blank = () => ({ tasks: [], habits: [], notes: [] });
export const uid = () => crypto.randomUUID();
export function example(today) {
  return {
    tasks: [
      "Planejar a semana",
      "Estudar React",
      "Comprar flores",
      "Separar um tempo para ler",
    ].map((text, i) => ({
      id: "demo-" + uid(),
      text,
      date: today,
      time: ["08:00", "10:30", "17:00", ""][i],
      star: i < 3,
      done: i === 0,
    })),
    habits: ["Caminhada", "Ler 10 páginas", "Alongamento"].map((text, i) => ({
      id: "demo-" + uid(),
      text,
      days: Array.from({ length: 7 }, (_, n) => shift(today, -n)).filter(
        (_, n) => (n + i) % 3 !== 2,
      ),
    })),
    notes: [
      {
        id: "demo-" + uid(),
        date: today,
        text: "Quero começar o ano com mais calma e reservar as manhãs para o que importa. ♡",
      },
    ],
  };
}
const offline = globalThis.location?.protocol === "file:";
const storage = "florir.v1";
export async function load() {
  const record = offline
    ? JSON.parse(localStorage.getItem(storage) || "null")
    : await fetch("/api/planner", { cache: "no-store" }).then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      });
  return record || { data: null, version: 0 };
}
export async function save(data, version) {
  if (offline) {
    if ((await load()).version !== version)
      throw Error("O planner mudou em outra aba. Recarregue a página.");
    localStorage.setItem(
      storage,
      JSON.stringify({ data, version: version + 1 }),
    );
    return version + 1;
  }
  const r = await fetch("/api/planner", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data, version }),
  });
  if (!r.ok) throw Error((await r.json()).error);
  return (await r.json()).version;
}

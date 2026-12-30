import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  CalendarDays,
  ListChecks,
  Sprout,
  NotebookPen,
  ChevronLeft,
  ChevronRight,
  Plus,
  Star,
  Check,
  X,
  Trash2,
  Download,
  Pencil,
  Paperclip,
} from "lucide-react";
import {
  key,
  parse,
  shift,
  week,
  month,
  fmt,
  uid,
  example,
  load,
  save,
} from "./model";
import portrait from "./retrato.png";
import { DailyHabits, Water } from "./Today";
import "./style.css";

const pages = ["Hoje", "Calendário", "Tarefas", "Hábitos", "Notas"];
const icons = [Sun, CalendarDays, ListChecks, Sprout, NotebookPen];
const labels = { tasks: "tarefa", habits: "hábito", notes: "nota" };
const today = () => key(new Date());
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const weekday = (d) => fmt(d, { weekday: "short" }).replace(".", "");
const short = (d) =>
  fmt(d, { day: "2-digit", month: "short" })
    .replace(" de ", " ")
    .replace(".", "");
const pretty = (d) =>
  cap(
    fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  );
function Icon({ title, onClick, children, extra = "" }) {
  return (
    <button
      className={"icon " + extra}
      aria-label={title}
      title={title}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
function Month({ date, select, tasks, large = false }) {
  const [view, setView] = useState(month(date));
  useEffect(() => setView(month(date)), [date]);
  const start = week(view)[0];
  const days = Array.from({ length: 42 }, (_, i) => shift(start, i));
  if (month(days[35]) !== view) days.splice(35);
  return (
    <div className={large ? "month big" : "month"}>
      <div className="flex items-center justify-between mb-3">
        <b>{cap(fmt(view, { month: "long", year: "numeric" }))}</b>
        <div className="flex">
          <Icon title="Mês anterior" onClick={() => setView(month(view, -1))}>
            <ChevronLeft />
          </Icon>
          <Icon title="Próximo mês" onClick={() => setView(month(view, 1))}>
            <ChevronRight />
          </Icon>
        </div>
      </div>
      <div className="grid grid-cols-7">
        {days.slice(0, 7).map((d) => (
          <small key={d}>{large ? weekday(d) : weekday(d)[0]}</small>
        ))}
        {days.map((d) => {
          const items = tasks.filter((t) => t.date === d);
          return (
            <button
              key={d}
              aria-label={pretty(d)}
              aria-pressed={d === date}
              className={
                (month(d) !== view ? "outside " : "") +
                (today() === d ? "now" : "")
              }
              onClick={() => select(d)}
            >
              <span>{parse(d).getDate()}</span>
              {large &&
                items.slice(0, 2).map((t) => (
                  <em key={t.id} className={t.done ? "line-through" : ""}>
                    {t.text}
                  </em>
                ))}
              {large && items.length > 2 && <small>+{items.length - 2}</small>}
              {items.length > 0 && <i />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
function Week({ date, select }) {
  return (
    <div className="week flex items-center">
      <Icon title="Semana anterior" onClick={() => select(shift(date, -7))}>
        <ChevronLeft />
      </Icon>
      {week(date).map((d) => (
        <button
          key={d}
          aria-label={pretty(d)}
          aria-pressed={date === d}
          onClick={() => select(d)}
        >
          <small>{weekday(d)}</small>
          {parse(d).getDate()}
          {today() === d && <i />}
        </button>
      ))}
      <Icon title="Próxima semana" onClick={() => select(shift(date, 7))}>
        <ChevronRight />
      </Icon>
    </div>
  );
}
function Editor({ draft, close, commit, busy, error }) {
  const { type, item } = draft;
  const [value, set] = useState(item);
  const [remove, ask] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
  }, []);
  const field = (k) => ({
    value: value[k],
    onChange: (e) => set({ ...value, [k]: e.target.value }),
  });
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="flex items-center justify-between mb-5">
        <h2>
          {remove
            ? "Excluir"
            : item.id
              ? "Editar"
              : type === "habits"
                ? "Novo"
                : "Nova"}{" "}
          {labels[type]}
          {remove ? "?" : ""}
        </h2>
        <Icon title="Fechar" onClick={() => !busy && close()}>
          <X />
        </Icon>
      </div>
      {remove ? (
        <>
          <p>
            Esta ação apaga o registro
            {type === "habits" ? " e todo o seu histórico" : ""}.
          </p>
          <div className="actions">
            <button onClick={() => ask(false)}>Cancelar</button>
            <button
              className="primary"
              disabled={busy}
              onClick={() => commit(null)}
            >
              Excluir
            </button>
          </div>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (value.text.trim())
              commit({
                ...value,
                id: item.id || uid(),
                text: value.text.trim(),
              });
          }}
        >
          <label>
            {type === "notes" ? "Texto" : "Nome"}
            {type === "notes" ? (
              <textarea rows="6" required maxLength="5000" {...field("text")} />
            ) : (
              <input required maxLength="120" {...field("text")} />
            )}
          </label>
          {type !== "habits" && (
            <label>
              Data
              <input
                type="date"
                required
                min="1000-01-01"
                max="9999-12-31"
                {...field("date")}
              />
            </label>
          )}
          {type === "tasks" && (
            <>
              <label>
                Horário opcional
                <input type="time" {...field("time")} />
              </label>
              <label className="flex gap-2 items-center">
                <input
                  type="checkbox"
                  checked={value.star}
                  onChange={() => set({ ...value, star: !value.star })}
                />
                Marcar como prioridade
              </label>
            </>
          )}
          {type === "habits" && (
            <p>
              O hábito aparecerá todos os dias. Você pode marcar cada dia
              separadamente.
            </p>
          )}
          <div className="actions">
            {item.id && (
              <Icon
                title="Excluir"
                onClick={(e) => {
                  e.preventDefault();
                  ask(true);
                }}
              >
                <Trash2 />
              </Icon>
            )}
            <button
              type="submit"
              className="primary"
              disabled={busy || !value.text.trim()}
            >
              Salvar
            </button>
          </div>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </dialog>
  );
}
function App() {
  const [record, setRecord] = useState(null),
    [page, go] = useState(0),
    [date, select] = useState(today);
  const [draft, edit] = useState(null),
    [error, warn] = useState(""),
    [busy, lock] = useState(false);
  const [filter, filterBy] = useState("Todas"),
    [search, query] = useState("");
  const saving = useRef(false);
  useEffect(() => {
    load()
      .then((r) => setRecord({ ...r, data: r.data || example(today()) }))
      .catch(() =>
        warn(
          "Não foi possível abrir os dados. Confira o armazenamento ou o servidor e recarregue.",
        ),
      );
  }, []);
  if (!record) return <main>{error || "Abrindo o planner…"}</main>;
  const { data, version } = record;
  const demo = (t) => t.id?.startsWith("demo-");
  const hasExamples = Object.values(data).some((list) => list.some(demo));
  function handleExamples(keep) {
    const next = Object.fromEntries(
      Object.entries(data).map(([k, list]) => [
        k,
        list
          .filter((t) => keep || !demo(t))
          .map((t) => (demo(t) ? { ...t, id: uid() } : t)),
      ]),
    );
    write(next);
  }
  async function write(next) {
    if (saving.current) return;
    const changedStar = next.tasks.find(
      (t) =>
        t.star &&
        !data.tasks.some(
          (old) => old.id === t.id && old.date === t.date && old.star,
        ),
    );
    if (
      changedStar &&
      next.tasks.filter((t) => t.date === changedStar.date && t.star).length > 3
    ) {
      warn(
        "Já há três prioridades nessa data. Retire uma estrela antes de escolher outra.",
      );
      return;
    }
    saving.current = true;
    lock(true);
    warn("");
    try {
      const v = await save(next, version);
      setRecord({ data: next, version: v });
      edit(null);
    } catch (e) {
      warn(
        e.message.includes("outra aba")
          ? e.message
          : "Não foi possível salvar. Verifique o armazenamento e tente novamente.",
      );
    } finally {
      saving.current = false;
      lock(false);
    }
  }
  const navigate = (i) => {
    go(i);
    filterBy("Todas");
    query("");
    window.scrollTo(0, 0);
  };
  const open = (type, item) =>
    edit({
      type,
      item:
        item ||
        {
          tasks: { text: "", date, time: "", done: false, star: false },
          habits: { text: "", days: [] },
          notes: { text: "", date },
        }[type],
    });
  const replace = (type, item) =>
    write({
      ...data,
      [type]: data[type].map((t) => (t.id === item.id ? item : t)),
    });
  function commit(value) {
    const { type, item } = draft;
    if (!value)
      return write({
        ...data,
        [type]: data[type].filter((t) => t.id !== item.id),
      });
    if (item.id)
      return write({
        ...data,
        [type]: data[type].map((t) =>
          t.id === item.id ? { ...value, id: demo(t) ? uid() : t.id } : t,
        ),
      });
    return write({ ...data, [type]: [value, ...data[type]] });
  }
  const all = page === 2;
  const tasks = data.tasks
    .filter((t) =>
      all
        ? filter === "Todas" ||
          (filter === "Prioridades"
            ? t.star
            : filter === "Concluídas"
              ? t.done
              : !t.done)
        : t.date === date,
    )
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.time || "z").localeCompare(b.time || "z"),
    );
  const done = tasks.filter((t) => t.done).length;
  const notes = data.notes
    .filter((t) =>
      page === 4
        ? t.text.toLocaleLowerCase().includes(search.toLocaleLowerCase())
        : t.date === date,
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const type = page === 3 ? "habits" : page === 4 ? "notes" : "tasks";
  const heading = (label, kind) => (
    <div className="title">
      <h2>{label}</h2>
      {kind === "tasks" && tasks.length > 0 && (
        <small>
          {all ? done : featured.filter((t) => t.done).length} /{" "}
          {all ? tasks.length : 3} feitas
        </small>
      )}
      {kind === "notes" && notes.length > 0 && (
        <Icon title="Adicionar nota" onClick={() => open("notes")}>
          <Plus />
        </Icon>
      )}
    </div>
  );
  const featured = tasks.filter((t) => t.star).slice(0, 3);
  const remaining = tasks.filter((t) => !featured.includes(t));
  const cups = data.water || [];
  const hours = new Date().getHours();
  const greeting =
    hours < 5 || hours >= 18
      ? "Boa noite!"
      : hours < 12
        ? "Bom dia!"
        : "Boa tarde!";
  const taskRow = (t) => (
    <div className="task" key={t.id}>
      <button
        className="tick"
        role="checkbox"
        aria-checked={t.done}
        aria-label={t.text}
        onClick={() => replace("tasks", { ...t, done: !t.done })}
      >
        {t.done && <Check />}
      </button>
      <button className="taskname" onClick={() => open("tasks", t)}>
        <span className={t.done ? "line-through opacity-65" : ""}>
          {t.text}
        </span>
        {(all || t.time) && (
          <small>
            {[all ? fmt(t.date, { dateStyle: "short" }) : "", t.time]
              .filter(Boolean)
              .join(" · ")}
          </small>
        )}
      </button>
      <Icon
        extra={t.star ? "star" : ""}
        title={t.star ? "Retirar prioridade" : "Priorizar"}
        onClick={() => replace("tasks", { ...t, star: !t.star })}
      >
        <Star />
      </Icon>
    </div>
  );
  const jump = (d) => {
    select(d);
    navigate(0);
  };
  return (
    <div className="shell">
      <aside>
        <button
          className="brand"
          onClick={() => jump(today())}
          aria-label="Florir, voltar para hoje"
        >
          <svg viewBox="0 0 58 46" fill="none" aria-hidden="true">
            <path
              d="M29 18C15 -8 -3 7 7 16C13 22 25 19 29 18C47 -6 59 5 52 14C46 22 35 19 29 18C27 27 17 37 6 35M30 18C31 32 40 32 42 43M27 19Q12 8 7 16M31 18Q45 8 52 14"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          florir
        </button>
        <button className="quick" onClick={() => open("tasks")}>
          <Plus />
          Nova tarefa
        </button>
        <nav>
          {pages.map((p, i) => {
            const Glyph = icons[i];
            return (
              <button
                key={p}
                aria-current={page === i ? "page" : undefined}
                onClick={() => (i === 0 ? jump(today()) : navigate(i))}
              >
                <Glyph />
                {p}
              </button>
            );
          })}
        </nav>

        <Month date={date} tasks={data.tasks} select={jump} />
        <div className="tools">
          <button
            onClick={() => {
              const a = document.createElement("a");
              a.download = "florir-" + today() + ".json";
              a.href = URL.createObjectURL(
                new Blob([JSON.stringify(data, null, 2)], {
                  type: "application/json",
                }),
              );
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 5000);
            }}
          >
            <Download />
            Exportar dados
          </button>
        </div>
      </aside>
      <main className={page === 0 ? "daily" : ""}>
        <div className="sheet">
          <header>
            <div>
              {page === 0 && (
                <p className="dateline">
                  {fmt(date, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              )}
              <h1>
                {page === 0
                  ? date === today()
                    ? greeting
                    : cap(fmt(date, { weekday: "long" }))
                  : pages[page]}
              </h1>
              {page === 0 && (
                <p className="summary">
                  {!tasks.length
                    ? "Nenhuma tarefa agendada."
                    : done === tasks.length
                      ? "Tudo feito por hoje."
                      : tasks.length - done === 1
                        ? "1 tarefa pendente."
                        : tasks.length - done + " tarefas pendentes."}
                </p>
              )}
              {page === 3 && <p>{pretty(date)}</p>}
            </div>
            {page === 0 ? (
              <div className="turn">
                <Icon
                  title="Dia anterior"
                  onClick={() => select(shift(date, -1))}
                >
                  <ChevronLeft />
                </Icon>
                <button onClick={() => jump(today())}>Hoje</button>
                <Icon
                  title="Próximo dia"
                  onClick={() => select(shift(date, 1))}
                >
                  <ChevronRight />
                </Icon>
              </div>
            ) : (
              <div className="flex items-center gap-2 flex-wrap">
                {date !== today() && (
                  <button className="back" onClick={() => jump(today())}>
                    Hoje
                  </button>
                )}
                <button className="primary" onClick={() => open(type)}>
                  <Plus />
                  {type === "habits" ? "Novo" : "Nova"} {labels[type]}
                </button>
              </div>
            )}
            {page === 0 && (
              <figure>
                <img
                  src={portrait}
                  alt="Menina de laço azul entre tulipas na janela"
                />
                <figcaption>
                  {fmt(date, { month: "long" })} <span>♡</span>
                </figcaption>
              </figure>
            )}
          </header>
          {error && !draft && <p role="alert">{error}</p>}
          {page === 3 && <Week date={date} select={select} />}
          {page === 1 && (
            <Month large date={date} tasks={data.tasks} select={jump} />
          )}
          <div className={page === 0 ? "layout" : ""}>
            {page === 0 && (
              <>
                <DailyHabits
                  date={date}
                  habits={data.habits}
                  edit={(item) => open("habits", item)}
                  toggle={(h) =>
                    replace("habits", {
                      ...h,
                      days: h.days.includes(date)
                        ? h.days.filter((d) => d !== date)
                        : [...h.days, date],
                    })
                  }
                />
                <Water
                  busy={busy}
                  count={cups.find((w) => w.date === date)?.count || 0}
                  change={(count) =>
                    write({
                      ...data,
                      water: [
                        ...cups.filter((w) => w.date !== date),
                        ...(count ? [{ date, count }] : []),
                      ],
                    })
                  }
                />
              </>
            )}
            {(page === 0 || all) && (
              <section className="tasks">
                {heading(all ? "Lista" : "As 3 principais", "tasks")}
                {all && (
                  <div className="filters">
                    {["Todas", "Pendentes", "Prioridades", "Concluídas"].map(
                      (f) => (
                        <button
                          aria-pressed={filter === f}
                          key={f}
                          onClick={() => filterBy(f)}
                        >
                          {f}
                        </button>
                      ),
                    )}
                  </div>
                )}
                {!tasks.length && <p>Nenhuma tarefa por aqui.</p>}
                {all ? (
                  tasks.map(taskRow)
                ) : (
                  <>
                    {featured.map(taskRow)}
                    {tasks.length > 0 && !featured.length && (
                      <p className="hint">
                        Use a estrela para escolher até três tarefas em
                        destaque.
                      </p>
                    )}
                    {remaining.length > 0 && (
                      <>
                        <h3>Outras tarefas</h3>
                        {remaining.map(taskRow)}
                      </>
                    )}
                  </>
                )}
                <button className="add" onClick={() => open("tasks")}>
                  <Plus />
                  Adicionar tarefa
                </button>
              </section>
            )}
            {page === 3 && (
              <section className="habits">
                {heading("Hábitos", "habits")}
                <div className="tracker">
                  <span />
                  {week(date).map((d) => (
                    <small className={date === d ? "selected" : ""} key={d}>
                      {weekday(d)[0]}
                    </small>
                  ))}
                  {data.habits.map((h) => (
                    <React.Fragment key={h.id}>
                      <button
                        className="habitname"
                        onClick={() => open("habits", h)}
                      >
                        {h.text}
                      </button>
                      {week(date).map((d) => {
                        const has = h.days.includes(d);
                        return (
                          <button
                            key={d}
                            className={"mark " + (d === date ? "selected" : "")}
                            role="checkbox"
                            aria-checked={has}
                            aria-label={h.text + " " + pretty(d)}
                            title={short(d)}
                            onClick={() =>
                              replace("habits", {
                                ...h,
                                days: has
                                  ? h.days.filter((s) => s !== d)
                                  : [...h.days, d],
                              })
                            }
                          >
                            <span>{has && <Check />}</span>
                          </button>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
                {!data.habits.length && (
                  <p>Crie um hábito para acompanhar a semana.</p>
                )}
                <button className="add" onClick={() => open("habits")}>
                  <Plus />
                  Adicionar hábito
                </button>
              </section>
            )}
            {(page === 0 || page === 4) && (
              <section className="notes">
                {page === 0 && (
                  <Paperclip className="clip" aria-hidden="true" />
                )}
                {page === 0 && heading("Notas", "notes")}
                {page === 4 && (
                  <input
                    type="search"
                    aria-label="Buscar notas"
                    placeholder="Buscar notas…"
                    value={search}
                    onChange={(e) => query(e.target.value)}
                  />
                )}
                {notes.map((n) => (
                  <button
                    key={n.id}
                    className="note"
                    onClick={() => open("notes", n)}
                  >
                    <div>
                      {page === 4 && <small>{pretty(n.date)}</small>}
                      {n.text}
                    </div>
                    <Pencil />
                  </button>
                ))}
                {!notes.length &&
                  (search ? (
                    <p>Nenhuma nota encontrada.</p>
                  ) : (
                    <button className="add" onClick={() => open("notes")}>
                      <Pencil />
                      Escrever uma nota…
                    </button>
                  ))}
              </section>
            )}
          </div>
        </div>
        <footer>
          {hasExamples ? (
            <div>
              Dados de exemplo.{" "}
              <button disabled={busy} onClick={() => handleExamples(false)}>
                Remover exemplos
              </button>{" "}
              ·{" "}
              <button disabled={busy} onClick={() => handleExamples(true)}>
                Manter exemplos
              </button>
            </div>
          ) : (
            <span>
              {busy
                ? "Salvando…"
                : location.protocol === "file:"
                  ? "Salvo neste navegador"
                  : "Salvo neste computador"}
            </span>
          )}
        </footer>
      </main>
      {draft && (
        <Editor
          draft={draft}
          busy={busy}
          error={error}
          close={() => edit(null)}
          commit={commit}
        />
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);

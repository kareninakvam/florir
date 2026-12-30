import React from "react";
import { Check, Minus, Plus } from "lucide-react";

export function DailyHabits({ habits, date, edit, toggle }) {
  const count = habits.filter((h) => h.days.includes(date)).length;
  return (
    <section className="dailyHabits">
      <div className="title">
        <h2>Hábitos</h2>
        <small>
          {count} de {habits.length} hoje
        </small>
      </div>
      <div className="petals">
        {habits.map((h) => {
          const done = h.days.includes(date);
          return (
            <div className="petal" key={h.id}>
              <button
                className="mark selected"
                role="checkbox"
                aria-label={h.text}
                aria-checked={done}
                onClick={() => toggle(h)}
              >
                <span>{done && <Check />}</span>
              </button>
              <span className="bloom" aria-hidden="true">
                {done ? "✿" : "❀"}
              </span>
              <button className="habitname" onClick={() => edit(h)}>
                {h.text}
              </button>
            </div>
          );
        })}
      </div>
      <button className="add" onClick={() => edit()}>
        <Plus />
        Adicionar hábito
      </button>
    </section>
  );
}
export function Water({ count, change, busy }) {
  const level = 104 - Math.min(8, count) * 10;
  return (
    <section className="water">
      <div className="title">
        <h2>Água</h2>
        <small aria-live="polite">
          {count} {count === 1 ? "copo" : "copos"}
        </small>
      </div>
      <div className="pour">
        <button
          disabled={busy || !count}
          aria-label="Remover um copo"
          onClick={() => change(count - 1)}
        >
          <Minus />
        </button>
        <svg viewBox="0 0 104 122" aria-hidden="true">
          <defs>
            <clipPath id="cup">
              <path d="M13 13 L23 104 Q52 115 81 104 L91 13Z" />
            </clipPath>
            <linearGradient id="liquid" x2="0" y2="1">
              <stop stopColor="#cbe6f2" />
              <stop offset="1" stopColor="#8fbcd5" />
            </linearGradient>
          </defs>
          <ellipse cx="52" cy="112" rx="38" ry="5" fill="#ebedf0" />
          <g clipPath="url(#cup)">
            {count > 0 && (
              <g transform={"translate(0 " + level + ")"}>
                <path d="M8 1 Q26 -6 50 0 T96 0 V110 H8Z" fill="url(#liquid)" />
                <g fill="#fff" stroke="#9fc8df" opacity=".8">
                  <rect
                    x="29"
                    y="-6"
                    width="18"
                    height="18"
                    rx="5"
                    transform="rotate(10 38 3)"
                  />
                  <rect
                    x="55"
                    y="-7"
                    width="19"
                    height="19"
                    rx="5"
                    transform="rotate(-15 64 3)"
                  />
                </g>
              </g>
            )}
            <path
              d="M21 22L29 93"
              stroke="white"
              strokeWidth="4"
              opacity=".7"
            />
          </g>
          <g fill="none" stroke="#819eb0" strokeWidth="1.5">
            <path d="M13 13 L23 104 Q52 115 81 104 L91 13" />
            <ellipse cx="52" cy="13" rx="39" ry="6" />
          </g>
          <path
            fill="#d2899c"
            d="M52 63 C37 53 47 47 52 53 C57 47 67 53 52 63"
          />
        </svg>
        <button
          aria-label="Adicionar um copo"
          disabled={busy}
          onClick={() => change(count + 1)}
        >
          <Plus />
        </button>
      </div>
    </section>
  );
}

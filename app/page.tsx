"use client";
import { useEffect, useState, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Target,
  Plus,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowDownLeft,
  Download,
  Moon,
  Sun,
  Layers,
  Trash2,
  LogOut,
  X,
  ChartPie,
} from "lucide-react";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_KEY;
const db = url && key ? createClient(url, key) : null;
type Item = {
  id: string;
  name: string;
  value: number;
  date: string;
  account: string;
  to: string;
  kind: string;
  cat: string;
  pending: boolean;
};
type Data = { accounts: Item[]; transactions: Item[]; goals: Item[] };
type Group = keyof Data;
const empty: Data = { accounts: [], transactions: [], goals: [] };
const iso = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const now = new Date(),
  today = iso(now);
const blank = {
  id: "",
  name: "",
  value: 0,
  date: today,
  account: "",
  to: "",
  kind: "Despesa",
  cat: "Alimentação",
  pending: false,
};
const cats = [
  "Alimentação",
  "Moradia",
  "Transporte",
  "Lazer",
  "Saúde",
  "Compras",
  "Salário",
  "Outros",
];
const colors = [
  "#099979",
  "#7466da",
  "#f4ac51",
  "#53adcd",
  "#da7396",
  "#82ba65",
  "#a29062",
  "#83949e",
];
function demo() {
  const d: Data = {
    accounts: [
      { ...blank, id: "1", name: "Conta principal", value: 438000 },
      { ...blank, id: "2", name: "Reserva", value: 260000 },
    ],
    transactions: [],
    goals: [
      {
        ...blank,
        id: "3",
        name: "Fundo de emergência",
        value: 1000000,
        account: "2",
      },
    ],
  };
  for (let i = 0; i < 6; i++) {
    const month = iso(new Date(now.getFullYear(), now.getMonth() - i, 1)).slice(
      0,
      8,
    );
    [
      "Salário",
      "Aluguel",
      "Mercado Central",
      "Uber",
      "Cinema",
      "Farmácia",
      "Projeto freelance",
    ].forEach((name, j) =>
      d.transactions.push({
        ...blank,
        name,
        id: i + "-" + j,
        date:
          month +
          String(
            Math.min(i ? 28 : now.getDate(), [1, 5, 8, 10, 13, 16, 19][j]),
          ).padStart(2, "0"),
        kind: j === 0 || j === 6 ? "Receita" : "Despesa",
        value:
          ([5800, 1850, 825, 265, 130, 210, 1250][j] +
            (i ? (i * 137 + j * 71) % 460 : 0)) *
          100,
        account: "1",
        cat: cats[[6, 1, 0, 2, 3, 4, 7][j]],
      }),
    );
  }
  return d;
}
function net(x: Item, id = "") {
  return x.kind === "Transferência"
    ? id === x.to
      ? x.value
      : id === x.account
        ? -x.value
        : 0
    : !id || id === x.account
      ? x.value * (x.kind === "Receita" ? 1 : -1)
      : 0;
}
export default function App() {
  const active = useRef("");
  const [reset, resetMode] = useState(false),
    [loaded, ready] = useState(false);
  const [data, set] = useState<Data | null>(null),
    [user, U] = useState(""),
    [rev, R] = useState(-1),
    [busy, B] = useState(false),
    [msg, M] = useState(""),
    [page, P] = useState(0),
    [dark, D] = useState(false),
    [hide, H] = useState(false),
    [offset, O] = useState(0),
    [query, Q] = useState(""),
    [modal, F] = useState<Group | null>(null),
    [edit, E] = useState(blank);
  useEffect(() => {
    if (!db) {
      set(demo());
      return;
    }
    if (new URLSearchParams(location.hash.slice(1)).has("error_description")) {
      M(
        "Este link expirou ou já foi usado. Tente entrar ou solicite outro link.",
      );
      history.replaceState(null, "", location.pathname);
    }
    const {
      data: { subscription },
    } = db.auth.onAuthStateChange((ev, s) => {
      ready(true);
      const id = s?.user.id || "";
      if (active.current !== id || ev === "SIGNED_OUT") {
        active.current = id;
        P(0);
        Q("");
        O(0);
        E(blank);
        resetMode(false);
        M("");
        set(null);
        F(null);
        R(-1);
      }
      if (ev === "PASSWORD_RECOVERY") resetMode(true);
      U(id);
    });
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!user || !db || reset) return;
    let live = true;
    set(null);
    db.from("ledgers")
      .select("*")
      .eq("owner", user)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!live) return;
        if (error)
          return M(
            "Falha ao consultar a base. Confira schema.sql e recarregue.",
          );
        R(data?.revision ?? -1);
        set(data?.data ?? empty);
        M("");
      });
    return () => {
      live = false;
    };
  }, [user, reset]);
  if (reset && db && user)
    return (
      <main className="login">
        <article>
          <h1>Nova senha</h1>
          <p role="status">{msg}</p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                password = String(f.get("new"));
              if (password !== f.get("repeat"))
                return M("As senhas precisam ser iguais.");
              B(true);
              try {
                const { error } = await db.auth.updateUser({ password });
                if (error)
                  return M(
                    "Não foi possível salvar. Use uma senha diferente ou solicite outro link.",
                  );
                M("");
                resetMode(false);
              } catch {
                M("Verifique sua conexão e tente de novo.");
              } finally {
                B(false);
              }
            }}
          >
            <label>
              Nova senha
              <input
                type="password"
                name="new"
                autoComplete="new-password"
                required
                minLength={8}
              />
            </label>
            <label>
              Repita a senha
              <input
                type="password"
                name="repeat"
                autoComplete="new-password"
                required
                minLength={8}
              />
            </label>
            <button className="primary" disabled={busy}>
              Salvar nova senha
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => resetMode(false)}
            >
              Cancelar
            </button>
          </form>
        </article>
      </main>
    );
  if (!data && (!db || !loaded)) return <main className="login">Finora</main>;
  if (!data)
    return (
      <main className="login">
        <article>
          <h1>Finora</h1>
          <p role="status">{msg}</p>
          {user ? (
            msg ? (
              <>
                <button onClick={() => location.reload()}>
                  Tentar novamente
                </button>
                <button onClick={() => db?.auth.signOut({ scope: "local" })}>
                  Sair
                </button>
              </>
            ) : (
              "Abrindo sua conta…"
            )
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!db || busy) return;
                const form = e.currentTarget;
                const fd = new FormData(form),
                  email = String(fd.get("email")).trim(),
                  password = String(fd.get("password"));
                const action = (e.nativeEvent as SubmitEvent).submitter?.id;
                const options = {
                  emailRedirectTo: window.location.origin + "/",
                };
                B(true);
                M("Aguarde…");
                try {
                  if (action === "recover") {
                    const { error } = await db.auth.resetPasswordForEmail(
                      email,
                      { redirectTo: options.emailRedirectTo },
                    );
                    M(
                      error
                        ? "Não foi possível enviar. Confira o e-mail e tente novamente mais tarde."
                        : "Se houver uma conta, confira seu e-mail e o spam para redefinir a senha.",
                    );
                    return;
                  }
                  const res =
                    action === "resend"
                      ? await db.auth.resend({ type: "signup", email, options })
                      : action === "create"
                        ? await db.auth.signUp({ email, password, options })
                        : await db.auth.signInWithPassword({ email, password });
                  if (res.error) {
                    const errors: Record<string, string> = {
                      email_not_confirmed:
                        "Falta confirmar seu e-mail. Abra o link mais recente na caixa de entrada ou no spam. Depois, volte aqui e entre com sua senha.",
                      invalid_credentials:
                        "E-mail ou senha incorretos. Se ainda não tem cadastro, escolha Criar conta.",
                      over_email_send_rate_limit:
                        "Limite de envios atingido. Confira o último e-mail ou tente novamente mais tarde.",
                      over_request_rate_limit:
                        "Muitas tentativas. Aguarde alguns minutos.",
                      weak_password:
                        "Escolha uma senha mais forte, com letras e números.",
                      user_already_exists:
                        "Este e-mail já tem cadastro. Entre com sua senha.",
                      email_address_invalid: "Confira o endereço de e-mail.",
                      email_address_not_authorized:
                        "O serviço de e-mail ainda não permite enviar para este endereço.",
                      signup_disabled:
                        "Cadastros temporariamente indisponíveis.",
                    };
                    M(
                      errors[res.error.code || ""] ||
                        "Não foi possível concluir. Tente novamente. Código " +
                          (res.error.code || res.error.status || "rede"),
                    );
                  } else if (
                    action === "resend" ||
                    (action === "create" &&
                      !("session" in res.data && res.data.session))
                  ) {
                    M(
                      "Confira sua caixa de entrada e o spam. Se houver um cadastro pendente, abra o link mais recente. Se a página não abrir, volte ao Finora e tente entrar.",
                    );
                  } else M("");
                } catch {
                  M("Falha de conexão. Tente novamente.");
                } finally {
                  B(false);
                }
              }}
            >
              <label>
                E-mail
                <input
                  required
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nome@exemplo.com"
                />
              </label>
              <label>
                Senha
                <input
                  required
                  name="password"
                  type="password"
                  minLength={8}
                  placeholder="8 caracteres ou mais"
                />
              </label>
              <button disabled={busy} className="primary">
                Entrar
              </button>
              <button disabled={busy} id="create">
                Criar conta
              </button>
              <button
                disabled={busy}
                id="resend"
                formNoValidate
                onClick={(e) => {
                  const field = e.currentTarget.form?.elements.namedItem(
                    "email",
                  ) as HTMLInputElement;
                  if (!field.reportValidity()) e.preventDefault();
                }}
              >
                Reenviar link de confirmação
              </button>
              <button
                disabled={busy}
                id="recover"
                formNoValidate
                onClick={(e) => {
                  const input = e.currentTarget.form?.elements.namedItem(
                    "email",
                  ) as HTMLInputElement;
                  if (!input.reportValidity()) e.preventDefault();
                }}
              >
                Esqueci minha senha
              </button>
              <button disabled={busy} type="button" onClick={() => set(demo())}>
                Explorar demonstração
              </button>
            </form>
          )}
        </article>
      </main>
    );
  const { accounts, transactions, goals } = data;
  const date = new Date(now.getFullYear(), now.getMonth() + offset, 1),
    month = iso(date).slice(0, 7),
    end = iso(new Date(date.getFullYear(), date.getMonth() + 1, 0));
  const rows = transactions
      .filter((x) => x.date.startsWith(month))
      .reverse()
      .sort((a, b) => b.date.localeCompare(a.date)),
    paid = rows.filter((x) => !x.pending);
  const sum = (list: Item[], id = "") =>
    list.reduce((a, x) => a + net(x, id), 0);
  const balance = (id = "", forecast = false) =>
    accounts.reduce((a, x) => a + (!id || id === x.id ? x.value : 0), 0) +
    sum(
      transactions.filter((x) => x.date <= end && (forecast || !x.pending)),
      id,
    );
  const income = sum(paid.filter((x) => x.kind === "Receita")),
    expense = -sum(paid.filter((x) => x.kind === "Despesa"));
  const money = (v: number) =>
    hide
      ? "••••"
      : (v / 100).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        });
  const categories = cats
    .map((name, i) => ({
      name,
      color: colors[i],
      v: -sum(paid.filter((x) => x.kind === "Despesa" && x.cat === name)),
    }))
    .filter((c) => c.v)
    .sort((a, b) => b.v - a.v);
  let total = 0;
  const ring = categories
    .map(
      (c) =>
        c.color + " " + total + "% " + (total += (100 * c.v) / expense) + "%",
    )
    .join(",");
  const bars = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(date.getFullYear(), date.getMonth() + i - 5, 1),
      list = transactions.filter(
        (x) => !x.pending && x.date.startsWith(iso(d).slice(0, 7)),
      );
    return {
      label: d.toLocaleString("pt-BR", { month: "short" }).slice(0, 3),
      values: [
        sum(list.filter((x) => x.kind === "Receita")),
        -sum(list.filter((x) => x.kind === "Despesa")),
      ],
    };
  });
  const max = Math.max(1, ...bars.flatMap((b) => b.values));
  const titles = ["Visão geral", "Movimentações", "Minhas contas", "Metas"];
  function open(g: Group, x?: Item) {
    M("");
    E(
      x ?? {
        ...blank,
        date: offset ? month + "-01" : today,
        account: accounts[0]?.id || "",
      },
    );
    F(g);
  }
  async function save(g: Group, x: Item, remove = false) {
    if (!data || busy || active.current !== user) return;
    if (
      remove &&
      g === "accounts" &&
      [...transactions, ...goals].some(
        (t) => t.account === x.id || t.to === x.id,
      )
    )
      return M("Conta em uso. Remova os vínculos primeiro.");
    if (remove && !confirm("Excluir este registro?")) return;
    if (
      !remove &&
      g === "goals" &&
      goals.some((t) => t.account === x.account && t.id !== x.id)
    )
      return M("Esta conta já financia uma meta. Selecione outra conta.");
    const next = {
      ...data,
      [g]: [...data[g].filter((t) => t.id !== x.id), ...(remove ? [] : [x])],
    };
    if (user && db) {
      B(true);
      try {
        const payload = { owner: user, revision: rev + 1, data: next };
        const table = db.from("ledgers");
        const { error } = await (
          rev < 0
            ? table.insert(payload)
            : table.update(payload).eq("owner", user).eq("revision", rev)
        )
          .select("revision")
          .single();
        if (active.current !== user) return;
        if (error) throw error;
        R(rev + 1);
      } catch {
        return M(
          "Não foi possível salvar. Recarregue para conferir a versão atual.",
        );
      } finally {
        B(false);
      }
    }
    set(next);
    F(null);
    M("");
    Q("");
    if (g === "transactions" && !remove)
      O(
        (+x.date.slice(0, 4) - now.getFullYear()) * 12 +
          Number(x.date.slice(5, 7)) -
          1 -
          now.getMonth(),
      );
  }
  const accountName = (id: string) =>
    accounts.find((t) => t.id === id)?.name || "";
  const visible = rows.filter((x) =>
    [
      x.name,
      x.cat,
      x.kind,
      accountName(x.account),
      accountName(x.to),
      x.pending ? "Pendente" : "Efetivado",
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  function csv() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob(
        [
          "\ufeff" +
            [
              [
                "Data",
                "Descrição",
                "Tipo",
                "Valor",
                "Categoria",
                "Conta",
                "Destino",
                "Situação",
              ],
              ...visible.map((x) => [
                x.date,
                x.name,
                x.kind,
                (x.value / 100).toFixed(2).replace(".", ","),
                x.cat,
                accountName(x.account),
                accountName(x.to),
                x.pending ? "Pendente" : "Efetivado",
              ]),
            ]
              .map((row) =>
                row
                  .map(
                    (s) =>
                      '"' +
                      s.replace(/^\s*[=+@-]/, "'$&").replaceAll('"', '""') +
                      '"',
                  )
                  .join(";"),
              )
              .join("\r\n"),
        ],
        { type: "text/csv" },
      ),
    );
    link.download = month + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  const options = accounts.map((a) => (
    <option key={a.id} value={a.id}>
      {a.name}
    </option>
  ));
  return (
    <div className={dark ? "dark shell" : "shell"}>
      <aside>
        <strong>
          <Layers /> Finora
        </strong>
        <small>MENU PRINCIPAL</small>
        {[LayoutDashboard, ArrowLeftRight, Wallet, Target].map((Icon, i) => (
          <button
            key={i}
            className={page === i ? "active" : ""}
            onClick={() => {
              P(i);
              Q("");
            }}
          >
            <Icon />
            {titles[i]}
          </button>
        ))}
        <footer>
          {user ? "Conta pessoal" : "Demonstração"}
          <small>{user ? "Dados na nuvem" : "Alterações temporárias"}</small>
          {db && (
            <button
              onClick={async () => {
                if (user) await db.auth.signOut({ scope: "local" });
                location.reload();
              }}
            >
              <LogOut />
              {user ? "Sair" : "Entrar"}
            </button>
          )}
        </footer>
      </aside>
      <main>
        <header>
          <div className="period">
            <button aria-label="Mês anterior" onClick={() => O(offset - 1)}>
              <ChevronLeft />
            </button>
            {date.toLocaleString("pt-BR", { month: "long", year: "numeric" })}
            <button aria-label="Próximo mês" onClick={() => O(offset + 1)}>
              <ChevronRight />
            </button>
          </div>
          <button aria-label="Alternar valores" onClick={() => H(!hide)}>
            {hide ? <EyeOff /> : <Eye />}
          </button>
          <button aria-label="Alternar tema" onClick={() => D(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
        </header>
        <section>
          <div className="line">
            <h1>{titles[page]}</h1>
            <button
              className="primary"
              onClick={() =>
                open(
                  !accounts.length || page === 2
                    ? "accounts"
                    : page === 3
                      ? "goals"
                      : "transactions",
                )
              }
            >
              <Plus />
              {!accounts.length || page === 2
                ? "Nova conta"
                : page === 3
                  ? "Nova meta"
                  : "Novo lançamento"}
            </button>
          </div>
          {!accounts.length && (
            <p>
              Cadastre sua primeira conta e informe o saldo anterior aos
              lançamentos.
            </p>
          )}
          {!page && (
            <>
              <div className="cards">
                {[balance(), income, expense].map((v, i) => (
                  <article key={i}>
                    <div className="label">
                      {i === 0 ? (
                        <Wallet />
                      ) : i === 1 ? (
                        <ArrowDownLeft />
                      ) : (
                        <ArrowUpRight />
                      )}
                      {["Saldo acumulado", "Receitas", "Despesas"][i]}
                    </div>
                    <h2>{money(v)}</h2>
                    <small>
                      {i === 0
                        ? "Previsto com pendências " + money(balance("", true))
                        : i === 1
                          ? "Entradas efetivadas"
                          : "Saídas efetivadas"}
                    </small>
                  </article>
                ))}
              </div>
              <div className="graphs">
                <article>
                  <h3>Fluxo de caixa</h3>
                  <small>
                    <i />
                    Receitas　
                    <i style={{ background: "#ff916f" }} />
                    Despesas
                  </small>
                  <div className="bars">
                    {bars.map((b) => (
                      <div key={b.label}>
                        {b.values.map((v, i) => (
                          <span
                            key={i}
                            title={money(v)}
                            style={{ height: (100 * v) / max + "%" }}
                          />
                        ))}
                        <small>{b.label}</small>
                      </div>
                    ))}
                  </div>
                </article>
                <article>
                  <h3>Despesas por categoria</h3>
                  {expense ? (
                    <div className="breakdown">
                      <div
                        className="ring"
                        style={{ background: "conic-gradient(" + ring + ")" }}
                      >
                        <b>
                          <ChartPie />
                        </b>
                      </div>
                      <div>
                        {categories.map((c) => (
                          <div key={c.name}>
                            <i style={{ background: c.color }} />
                            {c.name} <b>{Math.round((c.v * 100) / expense)}%</b>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p>Sem despesas efetivadas.</p>
                  )}
                </article>
              </div>
            </>
          )}
          {page < 2 ? (
            <article>
              <div className="line">
                {page ? (
                  <>
                    <input
                      placeholder="Buscar movimentações"
                      value={query}
                      onChange={(e) => Q(e.target.value)}
                    />
                    <button onClick={csv}>
                      <Download />
                      CSV
                    </button>
                  </>
                ) : (
                  <>
                    <h3>Últimas movimentações</h3>
                    <button onClick={() => P(1)}>
                      Ver todas <ChevronRight />
                    </button>
                  </>
                )}
              </div>
              {!visible.length && <p>Nenhuma movimentação encontrada.</p>}
              {visible.slice(0, page ? undefined : 5).map((x) => (
                <button
                  className="row"
                  key={x.id}
                  onClick={() => open("transactions", x)}
                >
                  {x.kind === "Receita" ? (
                    <ArrowDownLeft />
                  ) : x.kind === "Despesa" ? (
                    <ArrowUpRight />
                  ) : (
                    <ArrowLeftRight />
                  )}
                  <div>
                    {x.name}
                    <small>
                      {x.date.split("-").reverse().join("/")} ·{" "}
                      {x.pending ? "Pendente · " : ""}
                      {x.cat || x.kind} · {accountName(x.account)}
                      {x.to ? " → " + accountName(x.to) : ""}
                    </small>
                  </div>
                  <b
                    style={{
                      color: x.kind === "Receita" ? "#099979" : undefined,
                    }}
                  >
                    {money(x.kind === "Despesa" ? -x.value : x.value)}
                  </b>
                </button>
              ))}
            </article>
          ) : (
            <article>
              {(page === 2 ? accounts : goals).map((x) => (
                <button
                  className="row"
                  key={x.id}
                  onClick={() => open(page === 2 ? "accounts" : "goals", x)}
                >
                  <div>
                    {x.name}
                    {page === 3 && (
                      <small>
                        {accounts.find((a) => a.id === x.account)?.name} ·{" "}
                        {money(balance(x.account))} de {money(x.value)}
                      </small>
                    )}
                  </div>
                  {page === 2 ? (
                    money(balance(x.id))
                  ) : (
                    <progress max={x.value} value={balance(x.account)} />
                  )}
                </button>
              ))}
              {page === 3 && (
                <p>
                  Cada meta acompanha o saldo integral da conta vinculada. Use
                  uma conta separada por objetivo.
                </p>
              )}
            </article>
          )}
        </section>
      </main>
      {modal && (
        <div className="overlay">
          <article>
            <div className="line">
              <h3>
                {edit.id ? "Editar" : "Adicionar"}{" "}
                {modal === "accounts"
                  ? "conta"
                  : modal === "goals"
                    ? "meta"
                    : "lançamento"}
              </h3>
              <button disabled={busy} onClick={() => F(null)}>
                <X />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget),
                  value = Math.round(
                    Number(
                      String(f.get("value"))
                        .replace(/[.](?=[0-9]{3}(?:[.,]|$))/g, "")
                        .replace(",", "."),
                    ) * 100,
                  ),
                  name = String(f.get("name")).trim();
                if (
                  !name ||
                  !Number.isSafeInteger(value) ||
                  Math.abs(value) > 1e12 ||
                  (modal !== "accounts" && value <= 0)
                )
                  return M("Confira a descrição e o valor.");
                if (edit.kind === "Transferência" && edit.to === edit.account)
                  return M("Escolha outra conta de destino.");
                save(modal, {
                  ...edit,
                  name,
                  value,
                  id: edit.id || crypto.randomUUID(),
                  to: edit.kind === "Transferência" ? edit.to : "",
                  cat: edit.kind === "Transferência" ? "" : edit.cat,
                });
              }}
            >
              <label>
                Descrição
                <input
                  required
                  maxLength={60}
                  name="name"
                  defaultValue={edit.name}
                />
              </label>
              <label>
                {modal === "accounts"
                  ? "Saldo inicial"
                  : modal === "goals"
                    ? "Objetivo"
                    : "Valor"}{" "}
                (R$)
                <input
                  required
                  name="value"
                  inputMode="decimal"
                  pattern="-?([0-9]+([.,][0-9]{1,2})?|[0-9]{1,3}([.][0-9]{3})+(,[0-9]{1,2})?)"
                  placeholder="0,00"
                  defaultValue={
                    edit.id ? String(edit.value / 100).replace(".", ",") : ""
                  }
                />
              </label>
              {modal !== "accounts" && (
                <label>
                  Conta
                  <select
                    required
                    value={edit.account}
                    onChange={(e) => E({ ...edit, account: e.target.value })}
                  >
                    {options}
                  </select>
                </label>
              )}
              {modal === "transactions" && (
                <>
                  <label>
                    Tipo
                    <select
                      value={edit.kind}
                      onChange={(e) =>
                        E({
                          ...edit,
                          kind: e.target.value,
                          cat:
                            e.target.value === "Receita"
                              ? "Salário"
                              : "Alimentação",
                        })
                      }
                    >
                      <option>Despesa</option>
                      <option>Receita</option>
                      {accounts.length > 1 && <option>Transferência</option>}
                    </select>
                  </label>
                  {edit.kind === "Transferência" ? (
                    <label>
                      Destino
                      <select
                        required
                        value={edit.to}
                        onChange={(e) => E({ ...edit, to: e.target.value })}
                      >
                        <option value="">Selecione</option>
                        {options}
                      </select>
                    </label>
                  ) : (
                    <label>
                      Categoria
                      <select
                        value={edit.cat}
                        onChange={(e) => E({ ...edit, cat: e.target.value })}
                      >
                        {cats.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    Data
                    <input
                      type="date"
                      min="1900-01-01"
                      max="9999-12-31"
                      required
                      value={edit.date}
                      onChange={(e) => E({ ...edit, date: e.target.value })}
                    />
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={edit.pending}
                      onChange={(e) =>
                        E({ ...edit, pending: e.target.checked })
                      }
                    />{" "}
                    Pendente
                  </label>
                </>
              )}
              {msg && <p role="alert">{msg}</p>}
              <button disabled={busy} className="primary">
                Salvar
              </button>
              {edit.id && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => save(modal, edit, true)}
                >
                  <Trash2 />
                  Excluir
                </button>
              )}
            </form>
          </article>
        </div>
      )}
    </div>
  );
}

import type { Block } from "../types"

export function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g)
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
          return (
            <code key={index} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.88em]">
              {part.slice(1, -1)}
            </code>
          )
        }
        return <span key={index}>{part}</span>
      })}
    </>
  )
}

export function CodeBlock({ code, caption, lang }: { code: string; caption?: string; lang?: string }) {
  return (
    <figure className="my-4">
      {caption ? <figcaption className="mb-2 text-sm text-muted-foreground">{caption}</figcaption> : null}
      <pre className="overflow-x-auto rounded-xl border bg-zinc-950 p-4 text-[13px] leading-6 text-zinc-100">
        <code data-lang={lang}>{code}</code>
      </pre>
    </figure>
  )
}

export function BlockView({ block }: { block: Block }) {
  if (block.type === "p") {
    return (
      <p className="my-3 text-[1.02rem] leading-7">
        <Rich text={block.text} />
      </p>
    )
  }
  if (block.type === "h") {
    return <h3 className="mt-6 mb-2 font-heading text-xl">{block.text}</h3>
  }
  if (block.type === "intuition") {
    return (
      <aside className="my-4 rounded-xl border border-teal-800/20 bg-teal-50 px-4 py-3 text-[1.02rem] leading-7 dark:border-teal-300/20 dark:bg-teal-950/40">
        <p className="mb-1 text-xs font-semibold tracking-wide text-teal-900 uppercase dark:text-teal-100">
          Explain it simply
        </p>
        <p>
          <Rich text={block.text} />
        </p>
      </aside>
    )
  }
  if (block.type === "def") {
    return (
      <div className="my-3 grid gap-1 border-b border-border/80 pb-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
        <dt className="font-semibold">{block.term}</dt>
        <dd className="leading-7 text-foreground/90">
          <Rich text={block.text} />
        </dd>
      </div>
    )
  }
  if (block.type === "formula") {
    return (
      <div className="my-4 rounded-xl border border-amber-800/20 bg-amber-50 px-4 py-3 dark:border-amber-200/15 dark:bg-amber-950/30">
        <p className="text-xs font-semibold tracking-wide text-amber-950 uppercase dark:text-amber-100">{block.name}</p>
        <p className="mt-1 font-mono text-sm leading-6">{block.expr}</p>
        {block.note ? (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            <Rich text={block.note} />
          </p>
        ) : null}
      </div>
    )
  }
  if (block.type === "table") {
    return (
      <figure className="my-4">
        {block.caption ? <figcaption className="mb-2 text-sm text-muted-foreground">{block.caption}</figcaption> : null}
        <div className="overflow-x-auto rounded-xl border">
          <table className="study-table min-w-[36rem]">
            <thead>
              <tr>
                {block.headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>
                      <Rich text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </figure>
    )
  }
  if (block.type === "code") {
    return <CodeBlock code={block.code} caption={block.caption} lang={block.lang} />
  }
  if (block.type === "trap") {
    return (
      <aside className="my-3 rounded-xl border border-red-800/20 bg-red-50 px-4 py-3 dark:border-red-300/20 dark:bg-red-950/35">
        <p className="font-semibold text-red-900 dark:text-red-100">{block.title}</p>
        <p className="mt-1 leading-7">
          <Rich text={block.text} />
        </p>
      </aside>
    )
  }
  return (
    <ul className="my-3 list-disc space-y-2 pl-5 leading-7">
      {block.items.map((item) => (
        <li key={item}>
          <Rich text={item} />
        </li>
      ))}
    </ul>
  )
}

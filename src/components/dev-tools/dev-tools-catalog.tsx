"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  Clock3,
  Search,
  Star,
  X,
} from "lucide-react"

import { Section, SectionCard } from "@/components/shared/Section"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DEV_TOOLS,
  DEV_TOOL_CATEGORIES,
  getCategory,
  type DevToolCategoryId,
  type DevToolDefinition,
} from "@/constants/dev-tools"
import {
  clearRecentDevTools,
  recordDevToolVisit,
  toggleDevToolFavorite,
  useDevToolActivity,
} from "@/hooks/use-dev-tool-activity"
import { cn } from "cn"

type Filter = "all" | DevToolCategoryId

function matches(tool: DevToolDefinition, query: string) {
  if (!query) return true
  const category = getCategory(tool.category)
  const haystack = [
    tool.title,
    tool.description,
    category.label,
    ...tool.keywords,
  ]
    .join(" ")
    .toLowerCase()
  return haystack.includes(query)
}

function FavoriteButton({ tool }: { tool: DevToolDefinition }) {
  const { favorites } = useDevToolActivity()
  const active = favorites.includes(tool.id)

  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-pressed={active}
      aria-label={active ? `Unpin ${tool.title}` : `Pin ${tool.title}`}
      title={active ? "Remove from pinned" : "Pin to top"}
      className={cn(
        "text-muted-foreground hover:text-foreground",
        active && "text-primary hover:text-primary"
      )}
      onClick={() => toggleDevToolFavorite(tool.id)}
    >
      <Star className={cn(active && "fill-current")} />
    </Button>
  )
}

function ToolCard({ tool }: { tool: DevToolDefinition }) {
  const Icon = tool.icon
  return (
    <SectionCard
      lead={
        <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
      }
      title={tool.title}
      description={tool.description}
      action={<FavoriteButton tool={tool} />}
      className="h-full"
      contentClassName="flex-1"
      footer={
        <Button
          variant="outline"
          size="sm"
          className="w-full gap-1.5"
          onClick={() => recordDevToolVisit(tool.id)}
          render={<Link href={tool.href} />}
        >
          Open tool
          <ArrowRight className="size-3.5" />
        </Button>
      }
    />
  )
}

function QuickLink({
  tool,
  icon,
}: {
  tool: DevToolDefinition
  icon?: React.ReactNode
}) {
  const Icon = tool.icon
  return (
    <Link
      href={tool.href}
      onClick={() => recordDevToolVisit(tool.id)}
      className="group inline-flex min-w-0 items-center gap-1.5 rounded-full border border-border bg-muted/40 py-1 pr-3 pl-1.5 text-[11px] font-medium transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
    >
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-background/70 text-muted-foreground group-hover:text-primary">
        {icon ?? <Icon className="size-3" />}
      </span>
      <span className="truncate">{tool.title}</span>
    </Link>
  )
}

export function DevToolsCatalog() {
  const [query, setQuery] = React.useState("")
  const [filter, setFilter] = React.useState<Filter>("all")
  const { favorites, recent } = useDevToolActivity()

  const normalized = query.trim().toLowerCase()

  const visible = React.useMemo(
    () =>
      DEV_TOOLS.filter(
        (tool) =>
          (filter === "all" || tool.category === filter) &&
          matches(tool, normalized)
      ),
    [filter, normalized]
  )

  const groups = React.useMemo(() => {
    return DEV_TOOL_CATEGORIES.map((category) => ({
      category,
      tools: visible.filter((tool) => tool.category === category.id),
    })).filter((group) => group.tools.length > 0)
  }, [visible])

  const favoriteTools = React.useMemo(
    () =>
      favorites
        .map((id) => DEV_TOOLS.find((tool) => tool.id === id))
        .filter((tool): tool is DevToolDefinition => Boolean(tool)),
    [favorites]
  )

  const recentTools = React.useMemo(
    () =>
      recent
        .map((id) => DEV_TOOLS.find((tool) => tool.id === id))
        .filter((tool): tool is DevToolDefinition => Boolean(tool)),
    [recent]
  )

  const hasFilters = Boolean(normalized) || filter !== "all"

  const resetFilters = () => {
    setQuery("")
    setFilter("all")
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="space-y-1.5">
        <h1 className="font-heading text-xl font-semibold tracking-tight">
          Dev Tools
        </h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Small utilities that run entirely in your browser — nothing is
          uploaded, stored or sent anywhere.
        </p>
      </header>

      <div className="flex flex-col gap-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            placeholder="Search tools, formats, keywords…"
            aria-label="Search dev tools"
            onChange={(event) => setQuery(event.target.value)}
            className="h-8 pl-8 text-xs"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          <Button
            variant={filter === "all" ? "default" : "outline"}
            size="xs"
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            All
            <span className="ml-1 text-[10px] opacity-70">
              {DEV_TOOLS.length}
            </span>
          </Button>
          {DEV_TOOL_CATEGORIES.map((category) => {
            const count = DEV_TOOLS.filter(
              (tool) => tool.category === category.id
            ).length
            return (
              <Button
                key={category.id}
                variant={filter === category.id ? "default" : "outline"}
                size="xs"
                aria-pressed={filter === category.id}
                onClick={() => setFilter(category.id)}
              >
                {category.label}
                <span className="ml-1 text-[10px] opacity-70">{count}</span>
              </Button>
            )
          })}
          {hasFilters && (
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={resetFilters}
            >
              <X />
              Clear
            </Button>
          )}
        </div>
      </div>

      {favoriteTools.length > 0 && (
        <section className="space-y-2" aria-labelledby="pinned-tools">
          <h2
            id="pinned-tools"
            className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase"
          >
            Pinned
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {favoriteTools.map((tool) => (
              <QuickLink
                key={tool.id}
                tool={tool}
                icon={<Star className="size-3 fill-current" />}
              />
            ))}
          </div>
        </section>
      )}

      {recentTools.length > 0 && (
        <section className="space-y-2" aria-labelledby="recent-tools">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="recent-tools"
              className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase"
            >
              Recently used
            </h2>
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={clearRecentDevTools}
            >
              Clear
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {recentTools.map((tool) => (
              <QuickLink
                key={tool.id}
                tool={tool}
                icon={<Clock3 className="size-3" />}
              />
            ))}
          </div>
        </section>
      )}

      {groups.length > 0 ? (
        groups.map((group) => (
          <Section
            key={group.category.id}
            title={group.category.label}
            description={group.category.description}
            columns={3}
          >
            {group.tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </Section>
        ))
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center">
          <p className="text-sm font-medium">No tools match that search.</p>
          <p className="max-w-sm text-xs text-muted-foreground">
            Try a different keyword, or clear the filters to see all{" "}
            {DEV_TOOLS.length} tools.
          </p>
          <Button variant="outline" size="sm" onClick={resetFilters}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  )
}

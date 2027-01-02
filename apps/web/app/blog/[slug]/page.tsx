import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getPost, getPosts, morePosts } from "@/lib/content/blog";
import { getService } from "@/lib/content/services";
import { getArea } from "@/lib/content/areas";
import { getTool } from "@/lib/content/tools";
import { MdxContent } from "@/lib/content/mdx-content";
import { officialSources, shortUrl, sourceName } from "@/lib/content/official-sources";
import { independentReferences, referenceGroups } from "@/lib/content/references";
import { SOURCING_PATH } from "@/site.config";
import { absoluteUrl, buildMetadata } from "@/lib/seo/metadata";
import { blogPostingJsonLd, videoJsonLd } from "@/lib/seo/jsonld";
import { consultationHref, whatsappChatHref } from "@/lib/cta";
import { tocFromMarkdown } from "@/lib/content/toc";
import { ARTICLE_FORM_INTRO, ARTICLE_NEXT } from "@/lib/content/article-next";
import { CALL_LABEL } from "@/lib/nav";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { FaqList } from "@/components/shared/faq-list";
import { dateFmt, postDate } from "@/components/blog/post-card";
import { GuideVideo } from "@/components/blog/guide-video";
import { PostGrid } from "@/components/blog/post-grid";
import { ArticleContents } from "@/components/blog/article-contents";
import { CallBackBox } from "@/components/leads/call-back-box";
import { leadsEnabled } from "@/lib/leads/store";
import { Boundary, NextLink, RouteLink } from "@/components/shared/links";
import { Icon } from "@/components/shared/icons";

type Props = { params: Promise<{ slug: string }> };

/**
 * true, not false: with false, refreshing pages on demand (after a project import or publish) turns
 * these pre-built pages into 404s. Unknown slugs still get notFound() below.
 */
export const dynamicParams = true;

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPost((await params).slug);
  if (!p) return {};
  const base = buildMetadata({ title: p.seoTitle, description: p.description, path: `/blog/${p.slug}` });
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: p.published,
      modifiedTime: p.updated,
      section: getCategory(p.category)?.name,
    },
    alternates: { ...base.alternates, types: { "application/rss+xml": absoluteUrl("/blog/rss.xml") } },
  };
}

/**
 * Article (redesign guide section 09): breadcrumb, linked category, full title, byline, dated
 * "Published" or "Updated" line and read time; the short answer; "On this page" from the
 * article's H2s; the full article with its tables, sources and FAQs; one inline callback form
 * with WhatsApp; the guide's next step; then related guides. 752 px article plus a 248–280 px
 * rail from 1024 px.
 */
export default async function PostPage({ params }: Props) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const path = `/blog/${p.slug}`;
  const category = getCategory(p.category)!;
  const tools = p.related.tools.map(getTool).filter((x) => x !== null);
  const services = p.related.services.map(getService).filter((x) => x !== null);
  const areas = p.related.areas.map(getArea).filter((x) => x !== null);
  const d = postDate(p);
  const sources = officialSources(p.sources);
  const groups = referenceGroups(p.references);
  const referenceCount = independentReferences(p.references).length;
  const toc = tocFromMarkdown(p.raw);
  const next = ARTICLE_NEXT[p.slug];
  const forms = leadsEnabled();

  return (
    <>
      <JsonLd
        data={blogPostingJsonLd({
          title: p.title,
          description: p.description,
          path,
          published: p.published,
          updated: p.updated,
          section: category.name,
          wordCount: p.metadata.wordCount,
        })}
      />
      {p.video && <JsonLd data={videoJsonLd(p.video, p.published)} />}
      <section className="bg-white">
        <div className="nh-wrap pt-6 pb-8 md:pt-8">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Guides", path: "/blog" },
              { name: category.name, path: `/blog/category/${category.id}` },
            ]}
          />
          <p className="t-label mt-8">
            <Link href={`/blog/category/${category.id}`} className="text-teal hover:underline hover:underline-offset-[3px]">
              {category.name}
            </Link>
          </p>
          <h1 className="t-h1 mt-2 max-w-[56rem]">{p.title}</h1>
          <p className="t-meta mt-4 flex flex-wrap gap-x-4 gap-y-1 text-slate">
            <span>By Nexus Horizon team</span>
            <span>
              {d.label} <time dateTime={d.iso}>{dateFmt.format(new Date(d.iso))}</time>
            </span>
            <span>{p.metadata.readingTime} min read</span>
            <Link href={SOURCING_PATH} className="nh-link">
              How we source our guides
            </Link>
          </p>
          <div className="nh-notice mt-6 max-w-(--nh-read)">
            <p className="font-semibold text-navy">The short answer</p>
            <p data-testid="post-summary" className="mt-1">
              {p.summary}
            </p>
          </div>
        </div>
      </section>

      <Boundary />
      <div className="nh-wrap nh-section">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(15.5rem,17.5rem)] lg:gap-8">
          <aside aria-label="Article contents" className="min-w-0 lg:col-start-2 lg:row-start-1">
            <ArticleContents items={toc} />
          </aside>
          <article className="min-w-0 lg:col-start-1 lg:row-start-1">
            {p.video && <GuideVideo video={p.video} />}
            <div className="prose-nh">
              <MdxContent code={p.body} />
            </div>
            <div className="mt-12 max-w-(--nh-read)">
              <FaqList faqs={p.faqs} />
            </div>
            <div className="mt-10 max-w-(--nh-read) text-sm text-slate">
              {sources.length > 0 && (
                <details data-testid="post-sources" className="group rounded-lg border border-line bg-white">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 font-semibold text-navy [&::-webkit-details-marker]:hidden">
                    Official sources ({sources.length})
                    <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4 text-teal transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </summary>
                  <ol className="list-decimal space-y-2 border-t border-line px-4 py-3 pl-9">
                    {sources.map((src) => (
                      <li key={src}>
                        <a href={src} className="nh-link" rel="noopener nofollow" target="_blank">
                          {sourceName(src)}
                        </a>
                        <span className="block text-xs [overflow-wrap:anywhere] text-slate">{shortUrl(src)}</span>
                      </li>
                    ))}
                  </ol>
                </details>
              )}
              {groups.length > 0 && (
                <details data-testid="post-references" className="group mt-3 rounded-lg border border-line bg-white">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 font-semibold text-navy [&::-webkit-details-marker]:hidden">
                    Other references ({referenceCount})
                    <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4 shrink-0 text-teal transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </summary>
                  <div className="space-y-5 border-t border-line px-4 py-4">
                    <p>
                      Portals, research, news and commentary behind figures in this guide. These are not official
                      sources.
                      {p.referencesChecked && (
                        <>
                          {" "}
                          Links last checked <time dateTime={p.referencesChecked.slice(0, 10)}>{dateFmt.format(new Date(p.referencesChecked))}</time>.
                        </>
                      )}
                    </p>
                    {groups.map((g) => (
                      <section key={g.kind} aria-labelledby={`refs-${g.kind}`}>
                        <h3 id={`refs-${g.kind}`} className="!text-sm font-semibold text-navy">
                          {g.label}
                        </h3>
                        <ul className="mt-2 list-disc space-y-3 pl-5">
                          {g.items.map((r) => (
                            <li key={r.url} className="[overflow-wrap:anywhere]">
                              <a href={r.url} className="nh-link" rel="noopener nofollow" target="_blank">
                                {r.publisher}: {r.title}
                              </a>
                              <span className="mt-0.5 block text-slate">{r.supports}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                </details>
              )}
              <p className="mt-4">
                This guide is general information, last updated {dateFmt.format(new Date(p.updated))}. It is not legal, tax or
                financial advice. Rules and rates change; confirm the figures for your own purchase before you commit.
              </p>
            </div>

            <div className="mt-12 max-w-(--nh-read)">
              {forms ? (
                <CallBackBox
                  path={path}
                  intro={ARTICLE_FORM_INTRO[p.slug] ?? "Questions about this guide or your own purchase? Consultations are always free."}
                />
              ) : (
                <section id="call-back" aria-labelledby="call-back-heading" className="rounded-2xl border border-line bg-paper p-5 lg:p-6">
                  <h2 id="call-back-heading" className="t-h3">
                    Talk to an advisor
                  </h2>
                  <p className="mt-2 text-slate">Consultations are always free, on WhatsApp or a call.</p>
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <a href={consultationHref(path)} target="_blank" rel="noopener" className="nh-btn nh-btn-primary">
                      {CALL_LABEL}
                      <Icon name="right" />
                    </a>
                    <a href={whatsappChatHref(path)} target="_blank" rel="noopener" className="nh-btn nh-btn-tint">
                      Ask on WhatsApp
                    </a>
                  </div>
                </section>
              )}
            </div>

            <div className="mt-10 grid max-w-(--nh-read) gap-6 sm:grid-cols-2 [&>*]:min-w-0">
              {next && (
                <nav aria-label="Next step" className="nh-notice">
                  <h2 className="t-h3">{next.label}</h2>
                  <ul className="mt-3 flex flex-col items-start gap-2">
                    {next.links.map((l) => (
                      <li key={l.href} className="max-w-full">
                        <RouteLink href={l.href}>{l.text}</RouteLink>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              {tools.length + services.length + areas.length > 0 && (
                <nav aria-label="Useful next steps">
                  <h2 className="t-label text-slate">Useful next</h2>
                  <ul className="mt-3 space-y-2">
                    {tools.map((t) => (
                      <li key={t.slug}>
                        <Link href={`/calculators/${t.slug}`} className="nh-link">
                          {t.title}
                        </Link>
                      </li>
                    ))}
                    {services.map((s) => (
                      <li key={s.slug}>
                        <Link href={`/services/${s.slug}`} className="nh-link">
                          {s.title}
                        </Link>
                      </li>
                    ))}
                    {areas.map((a) => (
                      <li key={a.slug}>
                        <Link href={`/pune/${a.slug}`} className="nh-link">
                          {a.name} area guide
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
          </article>
        </div>

      </div>
      <Boundary />
      <section aria-labelledby="more-guides" className="nh-section">
        <div className="nh-wrap">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
            <h2 id="more-guides" className="t-h2">
              Related guides
            </h2>
            <NextLink href="/blog">Browse all guides</NextLink>
          </div>
          <div className="mt-6">
            <PostGrid posts={morePosts(p)} />
          </div>
        </div>
      </section>
    </>
  );
}

import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { protect, revealFade, revealText } from '../lib/reveal';
import { usePageMeta } from '../lib/app';
import { setDayRange } from '../lib/scroll';
import { arrival, TransitionLink } from '../lib/transition';
import { useMotionMode } from '../motion';
import { person, projects, sections, type Project, type ProjectImage } from '../content';
import NotFound from './NotFound';

function Figure({ image }: { image: ProjectImage }) {
  return (
    <figure data-figure className="my-[12svh]">
      <div data-wipe className="overflow-hidden rounded-[4px]">
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          width={1600}
          height={1000}
          className="aspect-[16/10] w-full object-cover"
        />
      </div>
      {image.caption && <figcaption className="mono mt-4 text-muted">{image.caption}</figcaption>}
    </figure>
  );
}

function Block({ id, title, paragraphs }: { id: string; title: string; paragraphs: string[] }) {
  return (
    <section aria-labelledby={id} data-block className="grid grid-cols-12 gap-x-6 gap-y-6 py-[7svh]">
      <h2 id={id} className="mono col-span-12 pt-2 text-muted md:col-span-3">
        {title}
      </h2>
      <div className="col-span-12 max-w-[68ch] space-y-6 text-[1.125rem] leading-[1.8] md:col-span-8 md:col-start-5">
        {paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </section>
  );
}

function Article({ project, next, index }: { project: Project; next: Project; index: number }) {
  const policy = useMotionMode();
  const root = useRef<HTMLElement>(null);
  const nextImg = useRef<HTMLImageElement>(null);
  const cs = project.caseStudy;
  const expanded = useRef(arrival.expanded);

  usePageMeta(`${project.title} · ${person.name}`, project.summary, `/work/${project.slug}`);

  useEffect(() => {
    setDayRange(0.42, 1);
    arrival.expanded = false;
    ScrollTrigger.refresh();
  }, []);

  useGSAP(
    () => {
      const el = root.current!;
      const heroWrap = el.querySelector<HTMLElement>('[data-hero]')!;
      const heroImg = el.querySelector<HTMLElement>('[data-hero] img')!;
      const title = el.querySelector<HTMLElement>('h1')!;

      // Header image: if we arrived by the expanding image it is already in place; otherwise it eases in.
      if (policy.animate && !expanded.current) {
        const done = protect(heroWrap);
        gsap.fromTo(heroWrap, { opacity: 0, filter: 'blur(12px)' }, { opacity: 1, filter: 'blur(0px)', duration: 1.6, ease: 'power3.out', onStart: done, clearProps: 'filter' });
      }
      if (policy.parallax) {
        gsap.fromTo(heroImg, { scale: 1.06, yPercent: 0 }, {
          scale: 1, yPercent: 8, ease: 'none',
          scrollTrigger: { trigger: heroWrap, start: 'top top', end: 'bottom top', scrub: true },
        });
      }

      revealText(title, policy, { scroll: false, delay: expanded.current ? 0.2 : 0.35, stagger: 0.05 });
      revealFade(el.querySelectorAll('[data-head-fade]'), policy, { scroll: false, delay: 0.7, stagger: 0.1, y: 16 });
      gsap.utils.toArray<HTMLElement>('[data-block]').forEach((b) => revealFade(b.children, policy, { trigger: b, stagger: 0.12, y: 24 }));

      // Images reveal with a slow clip-path wipe.
      if (policy.animate) {
        gsap.utils.toArray<HTMLElement>('[data-wipe]').forEach((w) => {
          const img = w.querySelector('img');
          const done = protect(w);
          gsap.set(w, { clipPath: 'inset(0% 0% 100% 0%)' });
          gsap.timeline({ scrollTrigger: { trigger: w, start: 'top 85%', once: true }, onStart: done })
            .to(w, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.out' })
            .from(img, { scale: policy.travel ? 1.12 : 1, duration: 2, ease: 'expo.out' }, 0);
        });
      }
    },
    { scope: root, dependencies: [policy.animate, policy.travel, policy.parallax], revertOnUpdate: true },
  );

  const meta: { label: string; value: React.ReactNode }[] = [
    { label: 'Role', value: project.role },
    { label: 'Stack', value: project.stack.join(', ') },
    { label: 'Year', value: project.year },
    { label: 'Status', value: project.status },
  ];
  const ext = [
    project.links?.live && { label: 'Visit site', href: project.links.live },
    project.links?.repo && { label: 'Source', href: project.links.repo },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <article ref={root}>
      <header>
        <div data-hero className="relative h-[78svh] w-full overflow-hidden">
          <img
            src={project.images.cover.src}
            alt={project.images.cover.alt}
            width={1600}
            height={1000}
            {...{ fetchpriority: "high" }}
            className="size-full object-cover"
          />
        </div>
        <div className="gutter pt-14 md:pt-20">
          <p data-head-fade className="mono text-muted">
            {project.client ? `${project.client} · ` : ''}Case study {String(index + 1).padStart(2, '0')}
          </p>
          <h1 className="mt-6 font-display text-[clamp(3rem,9vw,9rem)] font-extralight leading-[0.92] tracking-[-0.02em]" style={{ fontVariationSettings: "'opsz' 144" }}>
            {project.title}
          </h1>
          <p data-head-fade className="mt-8 max-w-[34ch] font-display text-[clamp(1.375rem,2.4vw,2.125rem)] font-light italic leading-snug">
            {project.summary}
          </p>
          <dl data-head-fade className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 md:grid-cols-5">
            {meta.map((m) => (
              <div key={m.label}>
                <dt className="mono text-muted">{m.label}</dt>
                <dd className="mt-2">{m.value}</dd>
              </div>
            ))}
            <div>
              <dt className="mono text-muted">Links</dt>
              <dd className="mt-2">
                {ext.length ? (
                  <ul className="space-y-1">
                    {ext.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className="link" data-cursor="Open">
                          {l.label}
                          <span aria-hidden="true"> ↗</span>
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-muted">Private</span>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="gutter mt-[8svh]">
        <Block id="cs-problem" title={sections.caseStudy.problem} paragraphs={cs.problem} />
        <Block id="cs-approach" title={sections.caseStudy.approach} paragraphs={cs.approach} />
        {project.images.gallery[0] && <Figure image={project.images.gallery[0]} />}
        <Block id="cs-role" title={sections.caseStudy.role} paragraphs={cs.role} />
        {project.images.gallery[1] && <Figure image={project.images.gallery[1]} />}
        <Block id="cs-outcome" title={sections.caseStudy.outcome} paragraphs={cs.outcome} />
      </div>

      <nav aria-label="More work" className="gutter mt-[12svh] pb-[8svh]">
        <TransitionLink
          to={`/work/${next.slug}`}
          image={() => nextImg.current}
          data-cursor="View"
          className="group grid grid-cols-12 items-end gap-x-6 gap-y-8 rounded-[4px]"
        >
          <div className="col-span-12 md:col-span-5">
            <p className="mono text-muted">{sections.caseStudy.next}</p>
            <p className="mt-4 font-display text-[clamp(2.5rem,6vw,5.5rem)] font-extralight leading-none">
              <span className="bg-[linear-gradient(var(--c-accent),var(--c-accent))] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-1000 ease-[var(--ease-calm)] group-hover:bg-[length:100%_1px]">
                {next.title}
              </span>
            </p>
            <p className="mt-4 max-w-[40ch] text-muted">{next.summary}</p>
          </div>
          <div className="col-span-12 overflow-hidden rounded-[4px] md:col-span-7">
            <img
              ref={nextImg}
              src={next.images.cover.src}
              alt=""
              loading="lazy"
              decoding="async"
              width={1600}
              height={1000}
              className="aspect-[16/9] w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-calm)] group-hover:scale-[1.03]"
            />
          </div>
        </TransitionLink>
        <p className="mt-16">
          <TransitionLink to="/#work" className="mono link">
            ← {sections.caseStudy.back}
          </TransitionLink>
        </p>
      </nav>
    </article>
  );
}

export default function CaseStudy() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) return <NotFound />;
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  return <Article key={project.slug} project={project} next={next} index={index} />;
}

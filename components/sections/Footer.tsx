import { GitHubMark } from "@/components/ui/GitHubMark";
import { Wordmark } from "@/components/ui/Wordmark";
import { site } from "@/content/site";

type FooterLink = { label: string; href: string; external?: boolean };

function Column({ title, links }: { title: string; links: FooterLink[] }) {
  const id = `footer-${title.toLowerCase()}`;
  return (
    <nav aria-labelledby={id} className="text-body">
      <p id={id} className="mb-1 text-on-ink">
        {title}
      </p>
      <ul>
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
              className="flex min-h-11 items-center text-on-ink-muted transition-colors duration-150 hover:text-on-ink"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  const { email, links } = site;

  return (
    <footer className="bg-ink px-6 pt-40 pb-12 text-on-ink">
      <div className="mx-auto grid max-w-page grid-cols-[minmax(0,1fr)_auto] items-end gap-10 max-stack:grid-cols-1">
        <div className="flex flex-col gap-3.5">
          <a
            href="#"
            aria-label="michaela, back to top"
            className="self-start text-on-ink-display transition-colors duration-150 hover:text-on-ink"
          >
            <Wordmark
              className="text-[clamp(3rem,6vw,4.5rem)] leading-none max-[22.5rem]:text-[2.5rem]"
              underlineClassName="mt-0.5 text-on-ink-accent"
              underlineWidth={150}
              underlineHeight={16}
            />
          </a>
          <div className="text-caption text-on-ink-muted">
            <p>
              © {new Date().getFullYear()} {site.legalName} · {site.footer.location}
            </p>
            <p>
              {site.footer.builtWith} ·{" "}
              <a
                href={site.footer.sourceRepo.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={site.footer.sourceRepo.ariaLabel}
                className="inline-flex items-center gap-1 whitespace-nowrap text-on-ink-muted transition-colors duration-150 hover:text-on-ink"
              >
                {site.footer.sourceRepo.label}
                <GitHubMark size={14} />
              </a>
            </p>
          </div>
        </div>

        <div className="flex gap-18 max-stack:gap-12">
          <Column
            title="Connect"
            links={[
              { label: "Send an email", href: `mailto:${email}` },
              { label: "Book a call", href: links.bookCall, external: true },
              { label: "LinkedIn", href: links.linkedin, external: true },
              { label: "GitHub", href: links.github, external: true },
            ]}
          />
          <Column
            title="Explore"
            links={[
              { label: "Work", href: "#work" },
              { label: "How I can help", href: "#help" },
              { label: "Kind words", href: "#words" },
              { label: "CV", href: links.cv, external: true },
            ]}
          />
        </div>
      </div>
    </footer>
  );
}

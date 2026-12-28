import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Device } from "@/components/device/device";
import { PostList } from "@/components/site/post-list";
import { ProjectCard } from "@/components/site/project-card";
import { ButtonLink } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { homeConfig } from "@/config/site";
import { getPosts } from "@/lib/blog/queries";
import { getProfile, getProjects, getServices, getSkills, getTestimonials } from "@/lib/content/queries";
import { homeGraph, JsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("home");

export default async function HomePage() {
  const [profile, projects, skills, services, testimonials, posts] = await Promise.all([
    getProfile(), getProjects(), getSkills(), getServices(), getTestimonials(), getPosts(),
  ]);
  const featured = projects.filter((project) => project.isFeatured).slice(0, homeConfig.featuredProjects);

  return (
    <>
      <JsonLd data={homeGraph(profile, skills)} />

      <section className="bg-field text-on-field">
        <div className="shell grid gap-x-6 pt-8 pb-12 split:min-h-[calc(100svh-4.5rem)] split:grid-cols-[1fr_1.12fr] split:content-center split:pt-4">
          <div className="split:self-end">
            <h1 className="display text-[clamp(3rem,1.3rem+6.8vw,8.25rem)] min-[2200px]:text-[10rem]">{profile.name}</h1>
            <p className="heading mt-6 max-w-[24ch] text-title">{profile.headline}</p>
          </div>
          {/* Phones see the device right after the headline. Wide screens see it beside everything. */}
          <div className="split:col-start-2 split:row-span-2 split:row-start-1">
            <Device idle={{ title: profile.name.split(" ")[0], line: profile.role }} />
          </div>
          <div>
            <p className="mt-4 max-w-[52ch]">{profile.intro}</p>
            <div className="mt-9 flex flex-wrap gap-x-4 gap-y-5">
              <ButtonLink href={routes.work} data-screen-title="Work" data-screen-line={projects.length === 1 ? "1 project" : `${projects.length} projects`}>See the work</ButtonLink>
              <ButtonLink href={routes.contact} tone="plain" data-screen-title="Contact" data-screen-line={profile.email}>Write to me</ButtonLink>
            </div>
            {profile.isAvailable && profile.availability && (
              <p className="mt-8 flex items-baseline gap-2.5 text-small">
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-[#1c6b3c] dark:bg-[#7fd6a0]" />
                {profile.availability}
              </p>
            )}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="work" className="shell band">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
            <h2 id="work" className="scroll-rise display text-display">Recent work</h2>
            <Link href={routes.work} className="text-link py-3 font-semibold">All {projects.length} projects</Link>
          </div>
          <div className="mt-12 grid gap-x-10 gap-y-16 md:grid-cols-2">
            {featured.map((project, index) => (
              <div key={project.id} className={index === 0 ? "md:col-span-2" : index === 2 ? "md:mt-20" : index === 3 ? "md:-mt-4 lg:col-span-2" : undefined}>
                <ProjectCard project={project} wide={index === 0 || index === 3} />
              </div>
            ))}
          </div>
        </section>
      )}

      {services.length > 0 && (
        <section aria-labelledby="services" className="bg-panel">
          <div className="shell band grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.6fr]">
            <h2 id="services" className="scroll-rise display text-display lg:max-w-[8ch]">What I can do for you</h2>
            <dl className="divide-y divide-line">
              {services.map((service) => (
                <div key={service.id} className="scroll-rise py-8 first:pt-1 last:pb-0">
                  <dt className="heading text-title">{service.title}</dt>
                  <dd className="mt-2 max-w-[56ch] text-lead text-mute">{service.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section aria-labelledby="about" className="shell band grid items-center gap-x-16 gap-y-10 md:grid-cols-[1fr_1.5fr]">
        {profile.photoUrl && (
          <Image src={profile.photoUrl} alt={profile.photoAlt ?? profile.name} width={400} height={400} sizes="(min-width: 768px) 36vw, 90vw" className="scroll-key aspect-square w-full max-w-sm rounded-screen object-cover" />
        )}
        <div>
          <h2 id="about" className="heading text-title">{profile.role} in {profile.location}</h2>
          {profile.now && <p className="mt-5 max-w-[52ch] text-lead">Right now: {lowerFirst(profile.now)}</p>}
          <p className="mt-7"><Link href={routes.about} className="text-link py-3 font-semibold">How I got here</Link></p>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section aria-labelledby="testimonials" className="bg-panel">
          <div className="shell band">
            <h2 id="testimonials" className="scroll-rise display text-display">From people I worked with</h2>
            <ul className="mt-12 grid gap-x-16 gap-y-12 md:grid-cols-2">
              {testimonials.map((item) => (
                <li key={item.id} className="scroll-rise">
                  <figure>
                    <blockquote className="text-lead">{item.quote}</blockquote>
                    <figcaption className="mt-4">
                      <span className="block font-semibold">{item.author}</span>
                      {item.authorRole && <span className="text-mute">{item.authorRole}</span>}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section aria-labelledby="writing" className="shell band">
          <div className="mb-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
            <h2 id="writing" className="scroll-rise display text-display">Latest writing</h2>
            <Link href={routes.blog} className="text-link py-3 font-semibold">All posts</Link>
          </div>
          <PostList posts={posts.slice(0, homeConfig.latestPosts)} headingLevel="h3" />
        </section>
      )}
    </>
  );
}

const lowerFirst = (value: string) => value.charAt(0).toLowerCase() + value.slice(1);

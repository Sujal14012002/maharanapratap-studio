import { useStudio } from "../context/StudioContext";
import { mediaUrl } from "../utils/media";
import Loader from "../components/Loader";
import ErrorState from "../components/ErrorState";
import Seo from "../components/Seo";

const FALLBACK_BIO =
  "Our story will appear here once the bio is added through the admin panel (Studio Settings → About Content).";

export default function About() {
  const { studio, loading, error, refresh } = useStudio();

  if (loading) return <div className="page-wrapper"><Loader label="Loading" /></div>;
  if (error) return <div className="page-wrapper"><ErrorState message={error} onRetry={refresh} /></div>;

  const stats = [
    { label: "Years of Experience", value: studio?.yearsOfExperience },
    { label: "Projects Completed", value: studio?.projectsCompleted },
    { label: "Happy Clients", value: studio?.happyClients },
  ].filter((s) => s.value);

  // Split the bio on blank lines so every paragraph renders (and is crawlable) as its own <p>
  const bio = (studio?.aboutContent || "").trim();
  const paragraphs = bio ? bio.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : [];

  const title = studio?.aboutTitle || "About the Studio";

  return (
    <div className="page-wrapper">
      <Seo title={title} description={bio} image={studio?.aboutImageUrl} path="/about" />

      <article className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        {/* image first on mobile, right column on desktop */}
<div className="order-1 lg:order-2 rounded-md overflow-hidden w-full h-[65vh] sm:h-[75vh] lg:h-[85vh] lg:sticky lg:top-28 bg-charcoal-lighter">
          {studio?.aboutImageUrl ? (
            <img
              src={mediaUrl(studio.aboutImageUrl)}
              alt={`${studio?.studioName || "Studio"} – ${title}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-ivory/30 font-display text-xl">
              Studio Image
            </div>
          )}
        </div>

        <div className="order-2 lg:order-1 min-w-0">
          <span className="text-gold text-xs tracking-[0.3em] mb-3 block">OUR STORY</span>
          <h1 className="section-heading mb-6">{title}</h1>

          {studio?.tagline && <p className="text-gold/90 font-display text-xl mb-5">{studio.tagline}</p>}

          <div className="space-y-4 text-ivory/70 leading-relaxed text-base break-words">
            {paragraphs.length > 0 ? (
              paragraphs.map((p, i) => (
                <p key={i} className="whitespace-pre-line">
                  {p}
                </p>
              ))
            ) : (
              <p className="text-ivory/50">{FALLBACK_BIO}</p>
            )}
          </div>

          {stats.length > 0 && (
            <div className="grid grid-cols-3 gap-4 sm:gap-6 mt-10">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="font-display text-2xl sm:text-3xl md:text-4xl text-gold">{s.value}+</p>
                  <p className="text-[11px] sm:text-xs text-ivory/50 tracking-wide mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

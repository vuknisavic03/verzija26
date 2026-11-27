// ClosingCta.jsx — završni poziv na prijavu, isti na svim javnim stranama.
// Menhetn u zalazak: fotografija klizi sporije od strane, a natpis i akcija stoje na tamnom obrisu grada.
import { Photo } from "./parallax";
import { PHOTOS } from "./photos";
import { APPLY, Btn, Title, Wrap } from "./ui";

export default function ClosingCta({
  title = "Prijave za leto 2027. su otvorene",
  text = "Prijava je besplatna i ne obavezuje. Popuni formular, a mi ti se javljamo sa procenom i sledećim koracima.",
  href = APPLY,
  label = "Prijavi se besplatno",
  onNavigate = () => {},
  id,
}) {
  return (
    <section id={id} className="site scroll-mt-24 bg-white px-2 pb-2 pt-2 sm:px-4 sm:pb-4">
      <div
        className="px-scope relative isolate flex min-h-[min(94svh,54rem)] flex-col justify-end overflow-hidden rounded-[2.5rem] text-white sm:min-h-[min(100svh,58rem)] sm:rounded-[3.5rem]"
        style={{ backgroundColor: PHOTOS["grad-zalazak"].color }}
      >
        <div className="px-img absolute inset-0 -z-10" style={{ "--py": "9%", "--ps": 1.22 }}>
          <Photo name="grad-zalazak" sizes="100vw" alt="" className="h-full w-full object-cover" style={{ objectPosition: "40% 58%" }} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[72%] bg-linear-to-t from-ink via-ink/80 to-transparent" aria-hidden="true" />
        <Wrap className="pb-10 pt-[38svh] sm:pb-14 lg:pb-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <Title text={title} size="xxl" className="max-w-[13ch] lg:col-span-7" />
            <div className="lg:col-span-5 lg:pb-2">
              <p className="max-w-xl text-lg leading-relaxed text-white/80">{text}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Btn variant="dark" size="lg" href={href} onClick={(e) => onNavigate(e, href)}>
                  {label}
                </Btn>
                <a href="tel:+381641072004" className="ln-static text-[16px] font-semibold text-white">
                  ili pozovi 064 107 2004
                </a>
              </div>
            </div>
          </div>
        </Wrap>
      </div>
    </section>
  );
}

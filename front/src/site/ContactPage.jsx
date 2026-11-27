// ContactPage.jsx — „Javi nam se": formular (ide kroz e-mail program dok backend nema endpoint),
// tamna kartica sa podacima i mapa koja dobija boju kad pređeš preko nje.
import { useState } from "react";
import { useTranslation } from "../i18n/LanguageContext";
import programItems from "../data/programItems";
import { Btn, PageIntro, Wrap, cx } from "./ui";

const DEFAULT_CONTACT = {
  agencyName: "American Adventure DOO",
  city: "Beograd",
  address: "Gospodar Jevremova 59/4, 11000 Beograd, Srbija",
  workingHours: "Ponedeljak – Petak: 09:00 – 17:00 h",
  phones: ["+381 11 4527 320", "+381 64 107 2004"],
  emails: [
    { label: "Glavna kancelarija & SWT", email: "beograd@workandtravel.rs" },
    { label: "Internship & Training", email: "internship@workandtravel.rs" },
    { label: "Avio karte", email: "aviokarte@workandtravel.rs" },
    { label: "Opšti upiti", email: "office.americanadventure@gmail.com" },
  ],
  mapEmbedUrl: "https://maps.google.com/maps?q=Gospodar+Jevremova+59,+Belgrade,+Serbia&t=&z=16&ie=UTF8&iwloc=&output=embed",
};

const telHref = (phone) => "tel:" + phone.replace(/[^\d+]/g, "");
const field =
  "mt-2 block w-full rounded-[14px] bg-ink/[0.05] px-4 text-[16px] text-ink placeholder:text-ink/40 transition-[background-color,box-shadow] duration-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-ink";
const label = "block text-[14px] font-semibold text-ink";

export default function ContactPage({ programs = programItems, contact = DEFAULT_CONTACT, onSubmit }) {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: "", email: "", phone: "", program: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | mail | error

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const programLabel = (value) => {
    const p = programs.find((item) => (item.key || item.label) === value);
    return p ? (p.key ? t(p.key) : p.label) : t("contact.programOther") || "Opšte pitanje";
  };

  // Dok backend nema endpoint za kontakt, upit ide kroz e-mail program posetioca — poruka
  // se ne „šalje" u prazno. Kada endpoint postoji, proslediti `onSubmit` (async) i forma šalje sama.
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (onSubmit) {
      setStatus("sending");
      try {
        await onSubmit(form);
        setStatus("sent");
      } catch {
        setStatus("error");
      }
      return;
    }
    const to = contact.emails[0]?.email;
    const subject = `Upit sa sajta — ${programLabel(form.program)}`;
    const body = [form.message, "", `${form.name}`, form.email, form.phone].filter((line) => line !== undefined).join("\n");
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("mail");
  };

  const reset = () => {
    setForm({ name: "", email: "", phone: "", program: "", message: "" });
    setStatus("idle");
  };

  const req = (
    <span className="text-red-600" aria-hidden="true">
      {" "}
      *
    </span>
  );
  const done = status === "sent" || status === "mail";

  return (
    <>
      <PageIntro photo="kontakt" photoPosition="62% 50%" title={t("contact.title") || "Javi nam se"} lead={t("contact.subtitle") || "Imaš pitanje o programu? Piši nam ili pozovi."} />

      <section className="bg-white pb-20 sm:pb-28">
        <Wrap>
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Formular */}
            <div className="rounded-[2.25rem] bg-white p-1 lg:col-span-7 lg:pr-10">
              {done ? (
                <div role="status" className="relative isolate overflow-hidden rounded-[2.25rem] bg-brand p-8 sm:p-12">
                  <p className="font-poster text-[clamp(2.4rem,5vw,4rem)] font-black leading-[0.95] text-ink">
                    {status === "sent" ? "Poruka je poslata" : "Poruka je spremna u tvom programu za e-poštu"}
                  </p>
                  <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-ink/80">
                    {status === "sent"
                      ? t("contact.success") || "Javljamo se radnim danima od 9 do 17."
                      : `Pošalji je odatle da bi stigla do nas. Ako se program nije otvorio, piši nam direktno na ${contact.emails[0]?.email}.`}
                  </p>
                  <Btn variant="ink" className="mt-8" onClick={reset}>
                    Napiši novu poruku
                  </Btn>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="grid gap-6 sm:grid-cols-2">
                  {status === "error" && (
                    <p role="alert" className="rounded-[14px] bg-red-50 px-4 py-3 text-[15px] text-red-700 sm:col-span-2">
                      Poruka nije poslata. Proverite internet vezu i pokušajte ponovo.
                    </p>
                  )}
                  <div className="sm:col-span-2">
                    <label htmlFor="c-name" className={label}>
                      {t("contact.name") || "Ime i prezime"}
                      {req}
                    </label>
                    <input id="c-name" type="text" required value={form.name} onChange={update("name")} className={cx(field, "h-14")} autoComplete="name" />
                  </div>
                  <div>
                    <label htmlFor="c-email" className={label}>
                      {t("contact.email") || "Email adresa"}
                      {req}
                    </label>
                    <input id="c-email" type="email" required value={form.email} onChange={update("email")} className={cx(field, "h-14")} autoComplete="email" />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className={label}>
                      {t("contact.phone") || "Telefon"} <span className="font-normal text-ink/60">({t("contact.optional") || "opciono"})</span>
                    </label>
                    <input id="c-phone" type="tel" value={form.phone} onChange={update("phone")} className={cx(field, "h-14")} autoComplete="tel" placeholder="+381 6…" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="c-program" className={label}>
                      {t("contact.program") || "Program koji vas zanima"}
                      {req}
                    </label>
                    <select id="c-program" required value={form.program} onChange={update("program")} className={cx(field, "h-14")}>
                      <option value="" disabled>
                        {t("contact.programPlaceholder") || "Izaberi program"}
                      </option>
                      {programs.map((p) => (
                        <option key={p.href} value={p.key || p.label}>
                          {p.key ? t(p.key) : p.label}
                        </option>
                      ))}
                      <option value="other">{t("contact.programOther") || "Opšte pitanje"}</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="c-message" className={label}>
                      {t("contact.message") || "Poruka"}
                      {req}
                    </label>
                    <textarea id="c-message" required rows={6} value={form.message} onChange={update("message")} className={cx(field, "resize-y py-3.5")} />
                  </div>
                  <div className="sm:col-span-2">
                    <Btn type="submit" variant="ink" size="lg" disabled={status === "sending"}>
                      {t("contact.send") || "Pošalji upit"}
                    </Btn>
                  </div>
                </form>
              )}
            </div>

            {/* Kontakt podaci */}
            <aside className="lg:col-span-5">
              <div className="grain relative isolate overflow-hidden rounded-[2.25rem] bg-ink p-8 text-white sm:p-10">
                <span className="pointer-events-none absolute -right-16 -top-16 -z-10 h-40 w-40 rounded-full bg-brand sm:-right-24 sm:-top-24 sm:h-64 sm:w-64" aria-hidden="true" />
                <dl className="space-y-8">
                  <div>
                    <dt className="text-[14px] font-medium text-white/60">{t("contact.infoTitle") || "Kancelarija u Beogradu"}</dt>
                    <dd className="mt-2 max-w-[70%] text-[16px] leading-relaxed">
                      <span className="block font-semibold">{contact.agencyName}</span>
                      {contact.address}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[14px] font-medium text-white/60">Radno vreme</dt>
                    <dd className="mt-2 text-[16px]">{contact.workingHours}</dd>
                  </div>
                  <div>
                    <dt className="text-[14px] font-medium text-white/60">Telefoni</dt>
                    <dd className="mt-2 flex flex-col gap-1">
                      {contact.phones.map((phone) => (
                        <a key={phone} href={telHref(phone)} className="font-poster w-fit text-[2.4rem] font-extrabold leading-[1.05] text-brand transition-[letter-spacing] duration-300 hover:tracking-[0.02em]">
                          {phone}
                        </a>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[14px] font-medium text-white/60">Email adrese</dt>
                    <dd className="mt-3 space-y-4">
                      {contact.emails.map((item) => (
                        <p key={item.email}>
                          <span className="block text-[14px] text-white/65">{item.label}</span>
                          <a href={`mailto:${item.email}`} className="ln break-all text-[16px] font-medium">
                            {item.email}
                          </a>
                        </p>
                      ))}
                    </dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>

          {/* Jedna mapa (Prilog 1B, Sekcija 6) */}
          <div className="group mt-6 overflow-hidden rounded-[2.25rem] bg-ink/5">
            <iframe
              title={`Mapa: ${contact.address}`}
              src={contact.mapEmbedUrl}
              className="block h-[22rem] w-full border-0 grayscale transition-[filter] duration-700 group-hover:grayscale-0 sm:h-[28rem]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Wrap>
      </section>
    </>
  );
}

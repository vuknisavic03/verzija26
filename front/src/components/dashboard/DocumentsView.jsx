// front/src/components/dashboard/DocumentsView.jsx
// Tab Dokumenta: samo pregled — šta je okačeno i šta možeš da preuzmeš.
// Kačenje, zamena i slanje rade se u tabu Aplikacija, u koraku kom dokument pripada.
import { Panel } from "./ui";
import { downloadContractPdf, downloadResponsibilityStatementPdf, getDs160Status, jobOfferState } from "../../data/candidateStore";

const linkCls = "text-[13px] font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink";

function Row({ name, step, file, url, status, tone = "text-ink-3", children }) {
  return (
    <li className="flex items-center justify-between gap-6 py-3.5">
      <div className="min-w-0">
        <p className="text-[15px] text-ink">{name}</p>
        <p className="mt-0.5 truncate text-[13px] text-ink-3">
          {step}
          {file ? ` · ${file}` : ""}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        {status && <span className={`text-[13px] ${tone}`}>{status}</span>}
        {url && (
          <a href={url} target="_blank" rel="noreferrer" className={linkCls}>
            Otvori
          </a>
        )}
        {children}
      </div>
    </li>
  );
}

export default function DocumentsView({ ctx }) {
  const { candidate: c, setView } = ctx;
  const contract =
    c.contractVerificationStatus === "approved"
      ? ["Odobren", "text-ink-3"]
      : c.contractVerificationStatus === "rejected"
      ? ["Vraćen", "text-red-700"]
      : c.signedContractFileName
      ? ["Na proveri", "text-amber-700"]
      : ["Nije okačen", "text-ink-3"];
  const dossier =
    c.documentsVerificationStatus === "approved" ? "Odobreno" : c.documentsVerificationStatus === "rejected" ? "Vraćeno" : null;
  const offer = { approved: "Odobren", pending: "Na proveri", rejected: "Vraćen", missing: "Nije okačen", locked: "Kasnije" }[jobOfferState(c)];
  const ds = getDs160Status(c.ds160);

  return (
    <div className="space-y-12">
      <Panel title="Tvoji dokumenti">
        <ul className="divide-y divide-line border-y border-line">
          <Row name="Potpisan ugovor" step="Registracija" file={c.signedContractFileName} url={c.signedContractUrl} status={contract[0]} tone={contract[1]} />
          <Row name="CV" step="Korak 1" file={c.cvFileName} url={c.cvUrl} status={dossier || (c.cvFileName ? "Okačen" : "Nije okačen")} />
          <Row
            name="Uverenje o studiranju"
            step="Korak 1"
            file={c.facultyCertFileName}
            url={c.facultyCertUrl}
            status={dossier || (c.facultyCertFileName ? "Okačeno" : "Nije okačeno")}
          />
          <Row
            name="MUP uverenje"
            step="Korak 1"
            file={c.policeCertificateFileName}
            url={c.policeCertificateUrl}
            status={dossier || (c.policeCertificateFileName ? "Okačeno" : "Nije okačeno")}
          />
          <Row name="Potpisan Job Offer" step="Korak 2" file={c.jobOfferFileName} url={c.jobOfferUrl} status={offer} />
          <Row name="DS-160 upitnik" step="Korak 3" status={ds.isComplete ? "Popunjen" : ds.isStarted ? `${ds.filledCount} od ${ds.totalCount}` : "Nije počet"} />
        </ul>
        <p className="mt-3 text-[13px] text-ink-3">
          Dokumente kačiš i menjaš u{" "}
          <button type="button" onClick={() => setView("put")} className={linkCls}>
            Aplikaciji
          </button>
          , u koraku kom pripadaju.
        </p>
      </Panel>

      <Panel title="Za preuzimanje">
        <ul className="divide-y divide-line border-y border-line">
          <Row name="Ugovor o posredovanju" step="Popunjen tvojim podacima">
            <button type="button" onClick={() => downloadContractPdf(c.id, c.email)} className={linkCls}>
              Preuzmi PDF
            </button>
          </Row>
          <Row name="Izjava o odgovornosti" step="Popunjena tvojim podacima">
            <button type="button" onClick={() => downloadResponsibilityStatementPdf(c.id, c.email)} className={linkCls}>
              Preuzmi PDF
            </button>
          </Row>
          <Row name="DS-160 upitnik u Word-u" step="Ako ti je lakše van portala">
            <a href="/documents/UPITNIK_za_izradu_DS160_J1.docx" download="UPITNIK_za_izradu_DS160_J1.docx" className={linkCls}>
              Preuzmi .docx
            </a>
          </Row>
          <Row name="Uputstvo za video predstavljanje" step="Korak 1">
            <a href="/documents/AA_Instrukcija_za_video_CV.pdf" download="AA_Instrukcija_za_video_CV.pdf" className={linkCls}>
              Preuzmi PDF
            </a>
          </Row>
        </ul>
      </Panel>
    </div>
  );
}

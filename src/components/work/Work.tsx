import { AgentPipeline } from './AgentPipeline'
import { CaseFiles } from './CaseFiles'
import { ProposalEngine, StageEmail } from './CrmDemos'
import { EventToChart } from './EventToChart'
import { FraudThreshold } from './FraudThreshold'
import { InvoiceLifecycle } from './InvoiceLifecycle'
import { ReportStudio } from './ReportStudio'
import { SystemsMap } from './SystemsMap'
import { SectionHead, StatTiles } from './ui'

const wrap = 'mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28'

/** Four pillars of the work, each with numbers, a live demo on sample data and case files. */
export function Work() {
  return (
    <div id="work" className="scroll-mt-24">
      <section id="measure" aria-labelledby="measure-h" className={wrap}>
        <SectionHead
          index="01"
          eyebrow="dashboards and analytics"
          title={<span id="measure-h">Defining what to measure, then building the dashboards.</span>}
          sub="A 15-product suite had no usage analytics. I defined every metric and event, wrote the instrumentation logic, wireframed each chart for developers, and built dashboards through UAT to production."
        />
        <StatTiles
          stats={[
            { k: 'Products covered', value: 15, t: 'every product in the suite gets its metrics, events and chart specs defined from scratch' },
            { k: 'Built to production', value: 9, t: 'through development and UAT, about 200+ hours, the largest individual load on a 5-analyst team' },
            { k: 'Active clients on live views', value: 30, suffix: '+', t: 'the revenue tables behind the dashboards are rebuilt every night' },
          ]}
        />
        <EventToChart />
        <CaseFiles pillar="measure" />
      </section>

      <section id="automate" aria-labelledby="automate-h" className={wrap}>
        <SectionHead
          index="02"
          eyebrow="finance automation"
          title={<span id="automate-h">Operations that run on triggers, not memory.</span>}
          sub="Finance agents that read two mailboxes, and billing that invoices, chases and reports on its own. Made-up documents run through the same steps my real agents follow. Send one, or send everything. Some files are traps, and some show gaps I have not closed yet."
        />
        <StatTiles
          stats={[
            { k: 'AI agents in production', value: 2, t: 'a PO intake agent and an expense invoice agent, on Gmail and Zimbra' },
            { k: 'Triggers running billing', value: 7, t: 'scheduled and on-edit, across 2 business entities and 2 spreadsheets' },
            { k: 'Business entities billed', value: 2, t: 'two spreadsheets, two sender identities, and one ledger write per invoice' },
          ]}
        />
        <AgentPipeline />
        <InvoiceLifecycle />
        <CaseFiles pillar="automate" />
      </section>

      <section id="build" aria-labelledby="build-h" className={wrap}>
        <SectionHead
          index="03"
          eyebrow="products I built"
          title={<span id="build-h">A CRM and a report studio, built from zero.</span>}
          sub="One production CRM for two business entities, and a Report Studio where anyone can pick a table, build charts, pivots and KPI cards, and pin them to shared dashboards. Everything below runs on made-up data."
        />
        <StatTiles
          stats={[
            { k: 'CRM built from zero', value: 1, t: 'for 2 business entities, with a proposal engine, PDF generation and Drive automation' },
            { k: 'Views in the Report Studio', value: 4, t: 'chart, pivot, summary and KPI, with Top N, sorting, filters and drill-down on every chart' },
            { k: 'Agentic email workflow', value: 1, t: 'on the Claude API: it notices a sales-stage change and sends a personalised client email' },
          ]}
        />
        <ReportStudio />
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <ProposalEngine />
          <StageEmail />
        </div>
        <CaseFiles pillar="build" />
      </section>

      <section id="detect" aria-labelledby="detect-h" className={wrap}>
        <SectionHead
          index="04"
          eyebrow="fraud analytics"
          title={<span id="detect-h">Finding fraud without flagging good customers.</span>}
          sub="At NPCI I worked on fraud analytics for UPI, RuPay and IMPS. The hard part is a trade-off: catch more fraud and you flag more genuine customers. Move the threshold and see it for yourself. Illustrative data, not NPCI data."
        />
        <StatTiles
          stats={[
            { k: 'Payment systems covered', value: 3, t: 'UPI, RuPay and IMPS, at 1.5 to 2 million transactions a day' },
            { k: 'Enterprise dashboards deployed', value: 3, t: 'RuPay and UPI 360, Fraud vs Non-Fraud, and Model Performance' },
            { k: 'Less manual reporting', value: 40, suffix: '%', t: 'after automating the reports, plus double-digit false-positive cuts from behavioural features' },
          ]}
        />
        <FraudThreshold />
        <CaseFiles pillar="detect" />
      </section>

      <SystemsMap />
    </div>
  )
}

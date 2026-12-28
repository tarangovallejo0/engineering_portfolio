import "./engine-development.css";

// Use the public URL convention of the portfolio if it runs under a subpath.
const figures = "/engine-development/";
const sections = [
  ["model", "Engine model"],
  ["acoustics", "Acoustics"],
  ["verification", "Numerical verification"],
  ["intake", "Intake study"],
  ["validation", "Model correlation"],
];

function Figure({ file, alt, size, children, compact = false }) {
  const url = figures + file;
  return (
    <figure className={compact ? "ed-figure ed-compact" : "ed-figure"}>
      <a href={url} target="_blank" rel="noopener noreferrer"
         aria-label={`Open full-size figure in a new tab: ${alt}`}>
        <img src={url} alt={alt} width={size[0]} height={size[1]} loading="lazy" />
      </a>
      <figcaption>{children}</figcaption>
    </figure>
  );
}

function DataTable({ title, columns, rows }) {
  return (
    <div className="ed-table-scroll" role="region" aria-label={title} tabIndex={0}>
    <table className="ed-table">
      <caption>{title}</caption>
      <thead><tr>{columns.map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>
        {rows.map(([label, ...values]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {values.map((value, i) => <td key={columns[i]}>{value}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}

function ModelFigure() {
  return (
    <Figure file="gt-power-model.webp" size={[1558, 1155]}
      alt="GT-POWER network from the throttle and restrictor through the cylinder to the exhaust, resonators, B26 muffler and microphone">
      KTM 450 SX-F four-stroke single model with the B26 muffler, not a finished B27 system. Select the diagram to enlarge it.
    </Figure>
  );
}

// Mount inside the existing GT-POWER chapter, not as a second chapter.
export function GtPowerOverview({ detailHref = "/#engine-development" }) {
  return (
    <div className="ed ed-overview">
      <div>
        <p>I built a transient 1D GT-POWER model of our single-cylinder KTM 450 SX-F
          to study how valve timing, intake geometry and exhaust pressure waves interact.</p>
        <p>At all six speeds, frequencies up to <strong>350 Hz</strong> accounted
          for at least <strong>91.4%</strong> of the simulated C-weighted mean-square
          acoustic pressure. That led me to investigate a Helmholtz side branch.</p>
        <p>At 7,000 RPM, GT-POWER predicted a <strong>4.97 dBC reduction</strong> with
          both resonators compared with the same muffler alone. The model overpredicts
          absolute levels, so I use it to rank designs for testing.</p>
        <p>When the shortest intake stacks triggered solver warnings, I repeated
          the 88-case sweep at two finer resolutions for a total of <strong>264 runs</strong>.</p>
        <a className="ed-link" href={detailHref}>Explore the GT-POWER studies <span aria-hidden="true">→</span></a>
      </div>
      <ModelFigure />
    </div>
  );
}

function EngineModel() {
  return (
    <section id="model" aria-labelledby="ed-model-heading">
      <h2 id="ed-model-heading">How does the exhaust interact with the engine?</h2>
      <p>I used ANSYS Fluent to estimate local pressure loss through a simplified
        muffler. To study when pressure waves reach the valves, I connected the
        intake, cylinder and exhaust in a transient 1D GT-POWER model. A virtual
        microphone tracks sound radiated from the outlet.</p>
      <ModelFigure />
      <h3>Valve lift and timing</h3>
      <p>I replaced generic lift curves with measured profiles for the two intake
        and two exhaust valves. The profiles set when the valves open and how
        far they lift. The two plots use different crank-angle and lift scales.</p>
      <div className="ed-pair">
        <div><h4>Intake valves</h4>
        <Figure file="intake-valve-lift.webp" size={[916, 649]}
          alt="Intake valve lift in millimeters versus crank angle, peaking near 10.69 mm">
          40 mm valve diameter, 10.69 mm peak lift.
        </Figure></div>
        <div><h4>Exhaust valves</h4>
        <Figure file="exhaust-valve-lift.webp" size={[909, 660]}
          alt="Exhaust valve lift in millimeters versus crank angle, peaking near 9.70 mm">
          33 mm valve diameter, 9.70 mm peak lift.
        </Figure></div>
      </div>
      <p>I used the same discharge coefficients for flow in both directions.
        I still need to check how that assumption affects predicted flow reversal.</p>
    </section>
  );
}

function Acoustics() {
  return (
    <section id="acoustics" aria-labelledby="ed-acoustics-heading">
      <h2 id="ed-acoustics-heading">Why test a resonator?</h2>
      <p>At every speed I simulated in the acoustic study, frequencies up to
        <strong> 350 Hz</strong> accounted for at least <strong>91.4%</strong> of
        the C-weighted mean-square acoustic pressure. I calculated each share by
        dividing the cumulative contribution through that frequency by the total
        for that run.</p>
      <div className="ed-split">
        <Figure file="frequency-study.webp" size={[2048, 1152]}
          alt="Cumulative simulated acoustic contribution versus frequency in Hz, highlighted at 350 Hz for six engine speeds">
          Frequency (Hz) on the horizontal axis. The vertical axis shows cumulative
          share of simulated C-weighted mean-square pressure.
        </Figure>
        <DataTable title="Share at or below 350 Hz" columns={["RPM", "Share"]}
          rows={[["2,800","99.3%"],["4,000","99.0%"],["5,000","97.9%"],["6,000","96.2%"],["6,500","91.5%"],["7,000","91.4%"]]} />
      </div>
      <p>Our four-stroke single fires once every two revolutions. At 7,000 RPM,
        the firing frequency is 7,000 / 120 ≈ 58.3 Hz, putting the first six
        harmonics at or below 350 Hz. I used 350 Hz to
        describe the low-frequency content. Choosing a resonator tuning frequency
        requires looking at individual peaks.</p>
      <div className="ed-branch">
        <Figure file="helmholtz-branch.webp" size={[243, 445]} compact
          alt="GT-POWER exhaust tee connected to a neck and spherical cavity">
          Helmholtz side branch in GT-POWER.
        </Figure>
        <div>
          <h3>Which resonators would I test together?</h3>
          <p>I modeled a Helmholtz side branch with a tee, neck and cavity.
            I compared it with the inline Vibrant resonator and then simulated
            both together. Each reduction uses the same muffler with neither
            resonator as its reference. The physical no-disc test used a different
            configuration.</p>
          <DataTable title="Predicted reduction (dBC)" columns={["Configuration", "2,800 RPM", "7,000 RPM"]}
            rows={[["Vibrant only","0.21","3.49"],["Helmholtz only","2.13","2.57"],["Both","2.97","4.97"]]} />
          <p>Of the two individual resonators, the Helmholtz branch reduced
            predicted sound more at idle and the Vibrant did more at 7,000 RPM.
            The pair gave the largest predicted reduction at both speeds.</p>
        </div>
      </div>
      <p className="ed-finding"><strong>GT-POWER overpredicts absolute sound levels.</strong>{" "}
        I’d test the pair against the muffler alone at matched speeds and
        loads, measuring both sound level and backpressure.</p>
      <details className="ed-more">
        <summary>See predicted sound levels across the RPM sweep</summary>
        <Figure file="resonator-comparison.webp" size={[2007,1131]}
          alt="Predicted C-weighted levels by RPM for the inline resonator, side branch and combined system">
          The three lines show predicted levels. The insets show changes
          relative to the muffler alone. A negative change corresponds to
          a positive reduction in the table.
        </Figure>
      </details>
    </section>
  );
}

function Verification() {
  return (
    <section id="verification" aria-labelledby="ed-verification-heading">
      <h2 id="ed-verification-heading">Did finer resolution change the results?</h2>
      <p>I simulated 11 velocity stack lengths from 0.5 to 2.5 inches in 0.2-inch steps
        at eight engine speeds in GT-POWER. I ran all 88 combinations on E85 at
        wide-open throttle (90°). The solver flagged the four shortest stacks
        for insufficient resolution in the taper.</p>
      <p>A single cell can span a large change in area in a short taper.
        I checked the GT-POWER flow documentation and repeated
        the sweep twice, changing only the stack discretization.</p>
      <div className="ed-compare">
        <DataTable title="Three sweeps of 88 runs each" columns={["Stack resolution", "Warnings", "Brake power (HP)¹"]}
          rows={[["Original","32","48.38"],["10 mm","8","47.08"],["5 mm","0","46.27"]]} />
        <p className="ed-footnote">¹ Power is for the 1.1-inch stack at 8,000 RPM. Warning counts cover each entire sweep.</p>
      </div>
      <Figure file="07_5mm_minus_10mm_power.webp" size={[2048,1121]}
        alt="Change in predicted power from 10 to 5 mm across 88 cases. The largest absolute change was +1.18 HP at 9,000 RPM with the 1.3-inch stack.">
        I subtracted the 10 mm prediction from the 5 mm prediction for each case.
        Positive values mean the finer spacing predicted more power.
        In the plots, “V8” identifies the model revision. The KTM 450 SX-F has one cylinder.
      </Figure>
      <p className="ed-finding"><strong>At 7,000 RPM the short stack lost almost its entire advantage.</strong>{" "}
        Refining the stack from 10 to 5 mm lowered the 0.5-inch prediction by
        1.13 HP and raised the 1.5-inch baseline by 0.10 HP. At 5 mm, the two
        predictions were just 0.01 HP apart.</p>
      <p>Across all 88 cases, the largest absolute change was 1.18 HP at
        9,000 RPM with the 1.3-inch stack. The largest relative change, 2.62%,
        occurred at a different point. The 5 mm sweep cleared all taper warnings.
        I’d refine the leading candidates again to check convergence.</p>
    </section>
  );
}

function IntakeStudy() {
  return (
    <section id="intake" aria-labelledby="ed-intake-heading">
      <h2 id="ed-intake-heading">Which RPM range should the intake favor?</h2>
      <p>In the 5 mm sweep, shortening the stack from 1.5 to 0.5 inches reduced
        predicted brake power by <strong>3.67% at 8,000 RPM</strong> and increased
        it by <strong>5.17% at 9,000 RPM</strong>.
        I compared each length with the 1.5-inch baseline at the same engine speed.</p>
      <Figure file="02_power_delta_percent.webp" size={[2047,1136]}
        alt="Predicted brake power change versus the 1.5-inch stack at eight speeds. Shorter stacks gain power at 9,000 and 10,000 RPM and lose power at 8,000 RPM.">
        The outlined column is the 1.5-inch baseline. Read across a row to
        compare stack lengths at one speed. Select the heatmap to enlarge it.
      </Figure>
      <details className="ed-more">
        <summary>See power changes in HP and the short-stack data</summary>
        <Figure file="01_power_delta_HP.webp" size={[2047,1136]}
          alt="Power difference in HP against the 1.5-inch stack. The 0.5-inch stack loses 1.73 HP at 8,000 RPM and gains 2.39 HP at 9,000 RPM.">
          Each cell shows the difference in simulated brake power at the same RPM.
        </Figure>
        <DataTable title="0.5-inch stack versus 1.5-inch baseline" columns={["RPM","Change (HP)","Change (%)"]}
          rows={[["2,800","+0.11","+0.82%"],["4,000","+0.15","+0.68%"],["5,000","−0.75","−2.56%"],["6,000","+0.26","+0.78%"],
                 ["7,000","+0.01","+0.03%"],["8,000","−1.73","−3.67%"],["9,000","+2.39","+5.17%"],["10,000","+1.67","+3.62%"]]} />
      </details>
      <h3>How much of the gain survives across the full range?</h3>
      <p>The highest predicted power was 48.65 HP at 9,000 RPM with the
        0.5-inch stack. Torque peaked at 31.52 ft-lbf at 7,000 RPM with the
        0.9-inch stack. To compare performance across a range, I integrated
        each curve over RPM using the trapezoidal rule and divided by the
        width of the band. This weights RPM uniformly across the band.</p>
      <Figure file="05_average_power.webp" size={[2047,1047]}
        alt="Mean brake power decreases with stack length from 35.346 HP at 0.5 inches to 34.799 HP at 2.5 inches. The 1.5-inch baseline averages 35.172 HP.">
        Bar height shows the change in average power from 2,800 to 10,000 RPM
        relative to the baseline. The labels give average HP and percent change.
      </Figure>
      <p>The 0.5-inch stack averaged <strong>about 0.5% more power than the baseline</strong>.
        The difference was about 0.17 HP. Only 0.03 HP separated the two shortest stacks.</p>
      <details className="ed-more">
        <summary>Compare average power and torque for selected stacks</summary>
        <DataTable title="RPM averages from 2,800 to 10,000 RPM" columns={["Length","Power (HP)","Torque (ft-lbf)"]}
          rows={[["0.5 in","35.346","28.983"],["0.7 in","35.316","28.981"],
                 ["0.9 in","35.289","28.978"],["1.5 in","35.172","28.914"],["2.5 in","34.799","28.706"]]} />
      </details>
      <h3>Which stacks would I test on the dyno?</h3>
      <p>The 2.5-inch stack led from 5,000 to 8,000 RPM. The 0.5-inch stack
        led from 7,000 to 10,000 RPM. Both lengths sit at the ends of the
        range I tested.</p>
      <Figure file="08_power_by_RPM_band.webp" size={[2048,1061]}
        alt="Average power change by stack length in four RPM bands. The midrange favors longer stacks and the three wider or higher bands favor shorter ones.">
        Each curve compares average power with the 1.5-inch stack in the same RPM band.
      </Figure>
      <div className="ed-compare">
        <DataTable title="Highest average power among sampled stacks in each band, relative to 1.5 in" columns={["RPM range","Stack","Power","Torque"]}
          rows={[["2,800–10,000","0.5 in","+0.50%","+0.24%"],["5,000–8,000","2.5 in","+0.35%","+0.46%"],
                 ["6,000–10,000","0.5 in","+0.94%","+0.71%"],["7,000–10,000","0.5 in","+1.10%","+0.82%"]]} />
      </div>
      <details className="ed-more">
        <summary>See torque across the same four RPM bands</summary>
        <Figure file="09_torque_by_RPM_band.webp" size={[2048,1061]}
          alt="Average torque change relative to 1.5 inches. The 2.5-inch stack gains 0.46% in the midrange and the 0.5-inch stack gains 0.82% from 7,000 to 10,000 RPM.">
          Each curve compares average torque with the baseline in the same band.
        </Figure>
      </details>
      <p className="ed-finding"><strong>I’d test both lengths against the 1.5-inch baseline.</strong>{" "}
        I’d use telemetry and gearing to see where the car spends time under
        load and prioritize those speeds for repeat tests.</p>
    </section>
  );
}

function Validation({ physicalTestHref }) {
  return (
    <section id="validation" aria-labelledby="ed-validation-heading">
      <h2 id="ed-validation-heading">How closely does the model match the engine?</h2>
      <p>For the stationary sound test, I used ECU data to match engine load.
        At 7,000 RPM and 21° simulated throttle, GT-POWER predicted a manifold
        absolute pressure of 71.45 kPa against a 72.75 kPa target. The
        <strong> −1.79%</strong> difference describes manifold pressure at that
        one stationary point, separate from the wide-open-throttle intake sweep. It does not establish acoustic correlation. Absolute sound levels are still overpredicted.</p>
      <p><strong>Sound testing.</strong> I placed the virtual microphone 500 mm
        from the outlet at 45°. I’d repeat the fixed-speed tests with the same
        microphone placement and matched exhaust configurations, then compare
        measured and simulated spectra.</p>
      <p><strong>Dyno testing.</strong> I’d hold the exhaust configuration
        constant while swapping velocity stacks and logging torque, power and
        backpressure. Repeat runs would show whether the predicted gains are
        large enough to distinguish from test variation.</p>
      <a className="ed-link" href={physicalTestHref}>See the physical sound tests and instrumentation <span aria-hidden="true">→</span></a>
    </section>
  );
}

// Mount in the existing site's content area. Use the existing site header, not a duplicate.
export function EngineDevelopment({ backHref = "#system-model", sectionHref = (id) => "#engine-development/" + id, physicalTestHref = "#physical-validation" }) {
  return (
    <article className="ed ed-report" aria-labelledby="ed-title">
      <header id="engine-development">
        <a className="ed-return" href={backHref}>← Back to GT-POWER in the exhaust case study</a>
        <p className="ed-kicker">Berkeley Formula Racing · B27</p>
        <h1 id="ed-title">Engine Development</h1>
        <p>I built a GT-POWER model of Berkeley Formula Racing’s KTM 450 SX-F
          to choose exhaust and intake hardware for testing. The model favored
          two resonators together. The preferred intake length changed with
          the RPM range.</p>
        <nav aria-label="Engine development studies">
          {sections.map(([id, label]) => <a key={id} href={sectionHref(id)}>{label}</a>)}
        </nav>
      </header>
      <EngineModel />
      <Acoustics />
      <Verification />
      <IntakeStudy />
      <Validation physicalTestHref={physicalTestHref} />
      <a className="ed-return" href={backHref}>← Back to GT-POWER in the exhaust case study</a>
    </article>
  );
}

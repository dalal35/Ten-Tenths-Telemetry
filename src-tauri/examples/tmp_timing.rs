use apex_telemetry::coach::runtime::{self, RuntimeEvidence};
fn main() {
    let args: Vec<_> = std::env::args().collect();
    let cpu = args.get(2).is_some_and(|a| a == "cpu");
    let hyp = |i: usize| serde_json::json!({"id":format!("strategy-{i}"),"hypothesis":"The entry may be compromising the exit because the apex speed stays below the modeled profile while the following straight recovers slowly.","experiment":"Try a calmer entry with an earlier release, then open the exit arc and compare the combined corner and following straight.","validation":"Repeat the same approach on several laps and compare the combined section time and exit speed, not apex speed alone."});
    for (label, facts, hyps) in [("typical", 8usize, 3usize), ("largest", 16, 5)] {
        let evidence: Vec<_> = (0..3).map(|c| RuntimeEvidence { evidence_id: format!("corner-{c}"), summary: serde_json::json!({
            "section":format!("segment-{c}"),
            "coaching":{"hypotheses":(0..hyps).map(hyp).collect::<Vec<_>>()},
            "facts":(0..facts).map(|f| serde_json::json!([format!("Profile speed at control point {f}"), 14.217+f as f64*0.731+c as f64, 15.093+f as f64*0.688, "m/s", ["gps-speed"]])).collect::<Vec<_>>(),
            "observation":"Recorded apex and exit speeds stay below the modeled profile across the final part of this corner and the start of the following straight.",
            "limitations":"Modeled comparison; line, grip and alignment can explain gaps. Pedals and steering are unmeasured."}).to_string() }).collect();
        let context = serde_json::json!({"factsColumns":["metric","recorded","modeled","unit","sourceChannels"],"objective":"Choose a supported intervention or investigate calibration when evidence is ambiguous. Model values are hypothetical; controls are unmeasured.","scope":"Full-lap section time includes entry costs and downstream effects. Gains are fixed; never add or rewrite them."}).to_string();
        let size: usize = evidence.iter().map(|e| e.summary.len()).sum();
        let t = std::time::Instant::now();
        let r = runtime::generate_with_context(std::path::Path::new(&args[1]), &evidence, &context, &std::sync::atomic::AtomicBool::new(false), cpu);
        let wall = t.elapsed().as_millis();
        match r {
            Ok((rows, m)) => println!("TIMING {label} chars={size} wall={wall} rows={} {}", rows.len(), serde_json::to_string(&m).unwrap()),
            Err(e) => println!("TIMING {label} chars={size} wall={wall} ERROR {e} {e:?}"),
        }
    }
}

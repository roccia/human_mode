use sysinfo::System;

use crate::{
    catalog::RULES,
    domain::{ProcessHit, RuleKind},
    matching::os_to_string,
};

pub(crate) fn scan_processes() -> Result<Vec<ProcessHit>, String> {
    let mut system = System::new_all();
    system.refresh_all();

    let current_pid = std::process::id();
    let mut hits = Vec::new();

    for (pid, process) in system.processes() {
        let pid_u32 = pid.as_u32();

        if pid_u32 == current_pid {
            continue;
        }

        let name = os_to_string(process.name());
        let executable = process
            .exe()
            .map(|path| path.display().to_string())
            .unwrap_or_default();
        let command = process
            .cmd()
            .iter()
            .map(|part| os_to_string(part))
            .collect::<Vec<_>>()
            .join(" ");

        for rule in RULES
            .iter()
            .filter(|rule| !matches!(rule.kind, RuleKind::Domain))
        {
            if rule.matches_process(&name, &executable, &command) {
                hits.push(ProcessHit {
                    pid: pid_u32,
                    name: name.clone(),
                    executable: executable.clone(),
                    command: command.clone(),
                    rule_id: rule.id.to_string(),
                    rule_label: rule.label.to_string(),
                    rule_kind: rule.kind,
                });
                break;
            }
        }
    }

    hits.sort_by(|left, right| {
        left.rule_label
            .cmp(&right.rule_label)
            .then(left.pid.cmp(&right.pid))
    });
    Ok(hits)
}

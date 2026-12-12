use crate::i18n::Reason;
use serde::{Deserialize, Serialize};

#[derive(Serialize)]
pub struct DefaultInfo {
    pub home_dir: String,
    pub default_root: &'static str,
}

#[derive(Serialize)]
pub struct InvalidPath {
    pub path: String,
    pub error: String,
}

#[derive(Serialize)]
pub struct PathValidation {
    pub valid: Vec<String>,
    pub invalid: Vec<InvalidPath>,
}

#[derive(Deserialize)]
pub struct ScanOptions {
    pub roots: Vec<String>,
    pub include_library: bool,
    pub include_tool_caches: bool,
    pub include_hidden: bool,
    pub respect_default_excludes: bool,
}

#[derive(Serialize)]
pub struct NodeModulesEntry {
    pub id: u64,
    pub path: String,
    pub project_name: String,
    pub parent_dir: String,
    pub size_bytes: u64,
    pub size_incomplete: bool,
    pub file_count: u64,
    pub modified_ms: u64,
}

// Preserve the reason key so the webview can translate old results after a language change.
#[derive(Serialize)]
pub struct SkippedSample {
    pub path: String,
    pub reason: Reason,
    pub code: Option<i32>,
}

#[derive(Serialize)]
#[serde(tag = "type")]
pub enum ScanEvent {
    Started,
    Batch {
        items: Vec<NodeModulesEntry>,
        scanned_dirs: u64,
        skipped_dirs: u64,
        unreadable_dirs: u64,
    },
    Progress {
        current_dir: String,
        scanned_dirs: u64,
        skipped_dirs: u64,
        unreadable_dirs: u64,
    },
    Finished {
        total_items: u64,
        total_bytes: u64,
        scanned_dirs: u64,
        skipped_dirs: u64,
        unreadable_dirs: u64,
        skipped_samples: Vec<SkippedSample>,
        duration_ms: u64,
        cancelled: bool,
    },
}

#[derive(Deserialize)]
pub struct DeleteRequest {
    pub paths: Vec<String>,
    pub permanent: bool,
}

#[derive(Serialize)]
#[serde(tag = "type")]
pub enum DeleteEvent {
    Progress {
        completed: u64,
        total: u64,
        current_path: String,
        freed_bytes: u64,
    },
    ItemResult {
        path: String,
        success: bool,
        error: Option<String>,
    },
    Finished {
        succeeded: u64,
        failed: u64,
        freed_bytes: u64,
        permanent: bool,
    },
}

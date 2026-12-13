fn main() {
    tauri_build::try_build(
        tauri_build::Attributes::new()
            .app_manifest(tauri_build::AppManifest::new().commands(&["helper_status", "helper_pair", "open_external", "fg_window", "care_show", "care_shutdown", "win_min", "bubble_show", "bubble_action", "work_bar", "work_stop"])),
    )
    .expect("tauri build");
}

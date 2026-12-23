fn main() {
    tauri_build::try_build(
        tauri_build::Attributes::new()
            .app_manifest(tauri_build::AppManifest::new().commands(&["helper_status", "helper_pair", "open_external", "fg_window", "care_show", "care_shutdown", "win_min", "bubble_show", "bubble_action", "work_bar", "work_stop", "hand_move", "hand_click", "screen_count", "rose_other_screen", "rose_main_screen"])),
    )
    .expect("tauri build");
}

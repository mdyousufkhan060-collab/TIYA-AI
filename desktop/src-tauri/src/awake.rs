// LOCKED (owner MD YOUSUF KHAN, Dec 5 2026 13:13, "1"): while ROSE runs and the PC is on charger, Windows does not go
// to sleep, so ROSE on the phone can always reach the PC. On battery Windows sleeps as usual (saves the battery).
// The screen may still turn off. Closing the lid follows his own Windows setting. Own file; started from main.rs.
#[cfg(windows)]
pub fn start() {
    #[repr(C)]
    struct Power { ac: u8, flag: u8, pct: u8, saver: u8, life: u32, full: u32 }
    #[link(name = "kernel32")]
    extern "system" {
        fn SetThreadExecutionState(f: u32) -> u32;
        fn GetSystemPowerStatus(p: *mut Power) -> i32;
    }
    const CONTINUOUS: u32 = 0x8000_0000;
    const SYSTEM: u32 = 0x0000_0001;
    std::thread::spawn(|| loop {
        let mut p = Power { ac: 255, flag: 0, pct: 0, saver: 0, life: 0, full: 0 };
        let on_ac = unsafe { GetSystemPowerStatus(&mut p) } != 0 && p.ac == 1;
        unsafe { SetThreadExecutionState(if on_ac { CONTINUOUS | SYSTEM } else { CONTINUOUS }); }
        std::thread::sleep(std::time::Duration::from_secs(60));
    });
}
#[cfg(not(windows))]
pub fn start() {}

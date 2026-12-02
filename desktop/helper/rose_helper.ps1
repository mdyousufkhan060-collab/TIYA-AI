# ROSE Helper (PC) - runs the PC commands you give in ROSE (myrosebd.com). Made for ROSE AI by MD YOUSUF KHAN - MY ROSE BD.
# LOCKED (owner, Dec 2 2026): no Python needed - Windows PowerShell only (built into Windows 10/11).
# Safe by design: never deletes files, never formats, never touches the registry or passwords, never opens bank /
# mobile-money sites or apps; shutdown / restart / closing apps run only after you said YES in ROSE; old jobs are skipped.
param([string]$Code = '', [string]$ConfigDir = '', [switch]$Quiet)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$URL = 'https://ukgwipazzjstjkdfaozg.supabase.co'
$KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES'   # public key (same as the website)
$HERE = Split-Path -Parent $MyInvocation.MyCommand.Path
if ($ConfigDir) { New-Item -ItemType Directory -Force -Path $ConfigDir | Out-Null; $CONFIG = Join-Path $ConfigDir 'config.json' } else { $CONFIG = Join-Path $HERE 'config.json' }
$BLOCKED = @('bkash','nagad','rocket','upay','bank','paypal','wallet','password')
$NEEDS_YES = @('shutdown','restart','close_app')
$APPS = @{ 'chrome'='chrome'; 'google chrome'='chrome'; 'edge'='msedge'; 'word'='winword'; 'excel'='excel'; 'powerpoint'='powerpnt';
  'notepad'='notepad'; 'calculator'='calc'; 'calc'='calc'; 'paint'='mspaint'; 'file explorer'='explorer'; 'explorer'='explorer';
  'settings'='ms-settings:'; 'vs code'='code'; 'vscode'='code'; 'whatsapp'='whatsapp:'; 'telegram'='telegram'; 'spotify'='spotify:';
  'camera'='microsoft.windows.camera:'; 'store'='ms-windows-store:'; 'cmd'='cmd' }
$FOLDERS = @{ 'downloads'='Downloads'; 'documents'='Documents'; 'desktop'='Desktop'; 'pictures'='Pictures'; 'music'='Music'; 'videos'='Videos' }

function Log($m) { Write-Host ((Get-Date -Format 'HH:mm:ss') + ' ' + $m) }
function Rpc($name, $body) {
  $json = $body | ConvertTo-Json -Depth 6 -Compress
  $bytes = [Text.Encoding]::UTF8.GetBytes($json)
  return Invoke-RestMethod -Uri "$URL/rest/v1/rpc/$name" -Method Post -Body $bytes -ContentType 'application/json; charset=utf-8' -Headers @{ apikey = $KEY } -TimeoutSec 20
}
function Keys($vk, $times = 1) { $w = New-Object -ComObject WScript.Shell; 1..$times | ForEach-Object { $w.SendKeys([string][char]$vk) } }
function IsBlocked($s) { foreach ($b in $BLOCKED) { if ($s.ToLower().Contains($b)) { return $true } }; return $false }


# ---- SEE-THINK-ACT (Dec 2 2026, owner OK): ROSE reads the open window and clicks / types like a person ----
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
Add-Type @"
using System; using System.Runtime.InteropServices; using System.Text;
public static class RoseWin {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint f, uint x, uint y, int d, UIntPtr e);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  public static string Title(IntPtr h) { var b = new StringBuilder(512); GetWindowText(h, b, 512); return b.ToString(); }
  public static void Click(int x, int y, bool dbl) { SetCursorPos(x, y); for (int i = 0; i < (dbl ? 2 : 1); i++) { mouse_event(2,0,0,0,UIntPtr.Zero); mouse_event(4,0,0,0,UIntPtr.Zero); } }
  public static void Wheel(int d) { mouse_event(0x800,0,0,d,UIntPtr.Zero); }
}
"@
$script:ELS = @()
$DANGER = 'send|delete|remove|pay|purchase|buy now|place order|confirm|submit|post|publish|transfer|uninstall|format|erase|পাঠান|মুছ|ডিলিট|পেমেন্ট|কিনুন|অর্ডার|কনফার্ম|পোস্ট'
function ReadScreen {
  $h = [RoseWin]::GetForegroundWindow(); $title = [RoseWin]::Title($h)
  if (IsBlocked $title) { return @{ title = '(hidden for safety)'; blocked = $true; elements = @() } }
  $root = [System.Windows.Automation.AutomationElement]::FromHandle($h)
  $cond = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::IsOffscreenProperty, $false)
  $all = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $cond)
  $out = @(); $script:ELS = @(); $i = 0
  foreach ($e in $all) {
    if ($i -ge 160) { break }
    try {
      $c = $e.Current; $r = $c.BoundingRectangle
      if ($r.Width -lt 4 -or $r.Height -lt 4 -or [double]::IsInfinity($r.X)) { continue }
      $t = $c.ControlType.ProgrammaticName -replace 'ControlType\.', ''
      if (@('Pane','Group','Custom','Separator','Thumb','ScrollBar','Image','TitleBar') -contains $t -and -not $c.Name) { continue }
      $name = [string]$c.Name; if ($name.Length -gt 80) { $name = $name.Substring(0, 80) }
      $val = ''; try { $vp = $e.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern); $val = [string]$vp.Current.Value; if ($val.Length -gt 60) { $val = $val.Substring(0, 60) } } catch {}
      if (-not $name -and -not $val -and @('Edit','Document','ComboBox') -notcontains $t) { continue }
      $script:ELS += ,@([int]($r.X + $r.Width / 2), [int]($r.Y + $r.Height / 2), $name, $e)
      $out += @{ i = $i; type = $t; name = $name; value = $val }
      $i++
    } catch {}
  }
  return @{ title = $title; elements = $out }
}
function FocusApp($name) {
  $n = $name.ToLower()
  $p = Get-Process | Where-Object { $_.MainWindowHandle -ne 0 -and ($_.MainWindowTitle.ToLower().Contains($n) -or $_.ProcessName.ToLower().Contains($n)) } | Select-Object -First 1
  if (-not $p) { return $false }
  [RoseWin]::ShowWindow($p.MainWindowHandle, 9) | Out-Null; [RoseWin]::SetForegroundWindow($p.MainWindowHandle) | Out-Null; Start-Sleep -Milliseconds 400; return $true
}

function RunJob($cmd) {
  $kind = ([string]$cmd.type).Trim().ToLower()
  $p = $cmd.payload
  if ($NEEDS_YES -contains $kind -and -not $cmd.confirmed_at) { return @('failed', @{}, "এই কাজের জন্য আপনার 'হ্যাঁ' দরকার।") }
  switch ($kind) {
    'open_app' {
      $name = ([string]$p.name).Trim()
      if (IsBlocked $name) { return @('failed', @{}, 'নিরাপত্তার জন্য ব্যাংক/টাকার অ্যাপ ROSE খোলে না।') }
      if (-not $name) { return @('failed', @{}, 'কোন অ্যাপ খুলব, নাম পাইনি।') }
      $t = $APPS[$name.ToLower()]; if (-not $t) { $t = $name }
      Start-Process $t
      return @('done', @{ app = $t }, "$name খুলেছি।")
    }
    'close_app' {
      $name = ([string]$p.name).Trim(); $exe = $APPS[$name.ToLower()]; if (-not $exe) { $exe = $name }
      $exe = $exe.TrimEnd(':'); if (-not $exe.ToLower().EndsWith('.exe')) { $exe += '.exe' }
      & taskkill /IM $exe | Out-Null
      return @('done', @{ app = $exe }, "$name বন্ধ করেছি।")
    }
    'open_folder' {
      $k = ([string]$p.name).Trim().ToLower(); $sub = $FOLDERS[$k]; if (-not $sub) { $sub = (Get-Culture).TextInfo.ToTitleCase($k) }
      $f = Join-Path $env:USERPROFILE $sub
      if (-not (Test-Path $f)) { return @('failed', @{}, 'এই ফোল্ডার পাইনি।') }
      Start-Process explorer.exe $f
      return @('done', @{ path = $f }, "$sub ফোল্ডার খুলেছি।")
    }
    'open_url' {
      $u = ([string]$p.url).Trim()
      if ($u -notmatch '^https?://') { return @('failed', @{}, 'লিংকটা ঠিক নয়।') }
      if (IsBlocked $u) { return @('failed', @{}, 'নিরাপত্তার জন্য ব্যাংক/টাকার সাইট ROSE খোলে না।') }
      Start-Process $u
      return @('done', @{ url = $u }, 'লিংক খুলেছি।')
    }
    'volume' {
      $a = ([string]$p.action).ToLower()
      if ($a -eq 'up') { Keys 175 5; return @('done', @{}, 'আওয়াজ বাড়িয়েছি।') }
      if ($a -eq 'down') { Keys 174 5; return @('done', @{}, 'আওয়াজ কমিয়েছি।') }
      Keys 173; return @('done', @{}, 'মিউট/আনমিউট করেছি।')
    }
    'media' {
      $a = ([string]$p.action).ToLower(); $vk = @{ next = 176; prev = 177; stop = 178 }[$a]; if (-not $vk) { $vk = 179 }
      Keys $vk
      $msg = @{ next = 'পরের গান দিয়েছি।'; prev = 'আগের গান দিয়েছি।' }[$a]; if (-not $msg) { $msg = 'চালু/বন্ধ করেছি।' }
      return @('done', @{}, $msg)
    }
    'type_text' {
      Set-Clipboard -Value ([string]$p.text); Start-Sleep -Milliseconds 300
      (New-Object -ComObject WScript.Shell).SendKeys('^v')
      return @('done', @{}, 'লিখে দিয়েছি।')
    }
    'screenshot' {
      Add-Type -AssemblyName System.Windows.Forms, System.Drawing
      $dir = Join-Path $env:USERPROFILE 'Pictures\ROSE'; New-Item -ItemType Directory -Force -Path $dir | Out-Null
      $path = Join-Path $dir ('screenshot ' + (Get-Date -Format 'yyyy-MM-dd HH-mm-ss') + '.png')
      $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
      $img = New-Object System.Drawing.Bitmap $b.Width, $b.Height
      $g = [System.Drawing.Graphics]::FromImage($img); $g.CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size); $img.Save($path)
      return @('done', @{ path = $path }, 'স্ক্রিনশট সেভ হয়েছে: Pictures\ROSE')
    }
    'read_screen' {
      Start-Sleep -Milliseconds 300
      $scr = ReadScreen
      return @('done', $scr, ('জানালা: ' + $scr.title))
    }
    'click' {
      $k = [int]$p.i
      if ($k -lt 0 -or $k -ge $script:ELS.Count) { return @('failed', @{}, 'আগে স্ক্রিন পড়তে হবে (read_screen)।') }
      $el = $script:ELS[$k]
      if ($el[2] -match $DANGER -and -not $cmd.confirmed_at) { return @('failed', @{ needs_yes = $true }, ("'" + $el[2] + "' চাপার আগে আপনার 'হ্যাঁ' দরকার।")) }
      if (IsBlocked $el[2]) { return @('failed', @{}, 'নিরাপত্তার জন্য এটা ROSE চাপে না।') }
      $done = $false
      if (-not $p.double) { try { $ip = $el[3].GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern); $ip.Invoke(); $done = $true } catch {} }
      if (-not $done) { [RoseWin]::Click($el[0], $el[1], [bool]$p.double) }
      Start-Sleep -Milliseconds 600
      return @('done', @{}, ("চাপ দিয়েছি: " + $el[2]))
    }
    'type_into' {
      $k = [int]$p.i
      if ($k -ge 0 -and $k -lt $script:ELS.Count) { $el = $script:ELS[$k]; try { $el[3].SetFocus() } catch { [RoseWin]::Click($el[0], $el[1], $false) }; Start-Sleep -Milliseconds 250 }
      Set-Clipboard -Value ([string]$p.text); Start-Sleep -Milliseconds 200
      (New-Object -ComObject WScript.Shell).SendKeys('^v')
      if ($p.enter) { Start-Sleep -Milliseconds 200; (New-Object -ComObject WScript.Shell).SendKeys('{ENTER}') }
      return @('done', @{}, 'লিখে দিয়েছি।')
    }
    'key' {
      $allowed = @('{ENTER}','{TAB}','{ESC}','{BACKSPACE}','{UP}','{DOWN}','{LEFT}','{RIGHT}','{PGUP}','{PGDN}','{HOME}','{END}','^a','^c','^v','^f','^t','^w','^l','^s','^z','%{TAB}','%{F4}','{F5}')
      $k = [string]$p.keys
      if ($allowed -notcontains $k) { return @('failed', @{}, 'এই কী ROSE চাপে না।') }
      if ($k -eq '%{F4}' -and -not $cmd.confirmed_at) { return @('failed', @{ needs_yes = $true }, "জানালা বন্ধের আগে আপনার 'হ্যাঁ' দরকার।") }
      (New-Object -ComObject WScript.Shell).SendKeys($k); Start-Sleep -Milliseconds 400
      return @('done', @{}, 'কী চেপেছি।')
    }
    'scroll' { [RoseWin]::Wheel($(if (([string]$p.dir) -eq 'up') { 600 } else { -600 })); Start-Sleep -Milliseconds 300; return @('done', @{}, 'স্ক্রল করেছি।') }
    'focus_app' {
      $name = ([string]$p.name).Trim(); if (IsBlocked $name) { return @('failed', @{}, 'নিরাপত্তার জন্য এটা ROSE খোলে না।') }
      if (FocusApp $name) { return @('done', @{}, "$name সামনে এনেছি।") }
      return @('failed', @{}, "$name খোলা পাইনি।")
    }
    'shutdown' { & shutdown /s /t 30; return @('done', @{}, '৩০ সেকেন্ড পর কম্পিউটার বন্ধ হবে।') }
    'restart' { & shutdown /r /t 30; return @('done', @{}, '৩০ সেকেন্ড পর রিস্টার্ট হবে।') }
    'cancel_shutdown' { & shutdown /a; return @('done', @{}, 'বন্ধ হওয়া বাতিল করেছি।') }
    'system_info' { return @('done', @{ pc = $env:COMPUTERNAME; os = [Environment]::OSVersion.VersionString }, "PC: $env:COMPUTERNAME") }
  }
  return @('failed', @{}, "'$kind' কাজটা ROSE Helper এখনো জানে না।")
}

function LoadCfg { if (Test-Path $CONFIG) { return Get-Content $CONFIG -Raw -Encoding UTF8 | ConvertFrom-Json } ; return [pscustomobject]@{ device_id = ''; token = '' } }
function SaveCfg($c) { $c | ConvertTo-Json | Set-Content -Path $CONFIG -Encoding UTF8 }

Write-Host ('=' * 52); Write-Host '  ROSE Helper (PC) - এই জানালাটা খোলা রাখুন'; Write-Host ('=' * 52)
$c = LoadCfg
while (-not $c.token) {
  Write-Host "`nROSE-এ: PC Control → Connect this PC চাপুন, ৬ অক্ষরের কোড দেখাবে।"
  if ($Code) { $pc = $Code.Trim(); $Code = ''; $code = $pc } elseif ($Quiet) { Log 'Waiting for pairing from the ROSE app...'; exit 3 } else { $code = (Read-Host 'কোডটা এখানে লিখে Enter দিন').Trim() }
  try {
    $r = Rpc 'rose_helper_pair' @{ p_code = $code; p_os = [Environment]::OSVersion.VersionString; p_name = $env:COMPUTERNAME }
    $c = [pscustomobject]@{ device_id = $r.device_id; token = $r.token }; SaveCfg $c
    Log ('✅ যুক্ত হয়েছে: ' + $(if ($r.name) { $r.name } else { 'My PC' }))
  } catch { Log ('কোড মেলেনি বা মেয়াদ শেষ। আবার চেষ্টা করুন। ' + $_.Exception.Message) }
}
Log 'চালু আছে। ROSE থেকে কাজ দিন…'
$fails = 0
try {
  while ($true) {
    try { $jobs = @(Rpc 'rose_helper_poll' @{ p_device = $c.device_id; p_token = $c.token }); $fails = 0 }
    catch {
      $fails++
      $err = [string]$_.ErrorDetails.Message + [string]$_.Exception.Message
      if ($err -match 'Not paired') { Log 'এই PC-র সংযোগ বাতিল হয়েছে। আবার যুক্ত করুন।'; Remove-Item $CONFIG -ErrorAction SilentlyContinue; if ($Quiet) { exit 4 }; & $MyInvocation.MyCommand.Path; return }
      if ($fails -eq 1 -or $fails -eq 10) { Log 'ইন্টারনেট/সার্ভার সমস্যা, আবার চেষ্টা করছি…' }
      Start-Sleep -Seconds ([Math]::Min(30, 2 * $fails)); continue
    }
    foreach ($cmd in $jobs) {
      if (-not $cmd -or -not $cmd.id) { continue }
      Log ('কাজ: ' + $cmd.type)
      try { $res = RunJob $cmd } catch { $res = @('failed', @{ error = $_.Exception.Message }, ('সমস্যা: ' + $_.Exception.Message)) }
      Log $res[2]
      try { Rpc 'rose_helper_done' @{ p_device = $c.device_id; p_token = $c.token; p_cmd = $cmd.id; p_status = $res[0]; p_result = $res[1]; p_text = $res[2] } | Out-Null }
      catch { Log ('ফলাফল পাঠানো যায়নি: ' + $_.Exception.Message) }
    }
    Start-Sleep -Seconds 2
  }
} finally {
  try { Rpc 'rose_helper_bye' @{ p_device = $c.device_id; p_token = $c.token } | Out-Null } catch {}
}

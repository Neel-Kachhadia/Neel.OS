# Lists open "Save As" windows that belong to Chrome; with -Close it presses their Cancel. Uses window messages, so it never takes focus.
param([switch]$Close)
Add-Type @'
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class SW { public delegate bool CB(IntPtr h, IntPtr l);
 [DllImport("user32.dll")] static extern bool EnumWindows(CB c, IntPtr l); [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n); [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
 [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p); [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h); [DllImport("user32.dll")] public static extern IntPtr GetWindow(IntPtr h, uint c); [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
 public static List<string> L() { var r = new List<string>(); EnumWindows((h,l)=>{ var c=new StringBuilder(99); GetClassName(h,c,99); if (c.ToString()=="#32770" && IsWindowVisible(h)) { var t=new StringBuilder(200); GetWindowText(h,t,200); uint p; GetWindowThreadProcessId(h,out p); r.Add(h.ToInt64()+"|"+p+"|"+GetWindow(h,4).ToInt64()+"|"+t); } return true; }, IntPtr.Zero); return r; } }
'@
$ids = (Get-Process chrome).Id
foreach ($r in [SW]::L()) { $q = $r -split '\|', 4; if ($ids -contains [int]$q[1] -and $q[3] -eq 'Save As') { "save window $($q[0]) on window $($q[2])"; if ($Close) { [void][SW]::PostMessage([IntPtr][long]$q[0], 0x111, [IntPtr]2, [IntPtr]::Zero); 'cancelled' } } else { "other dialog, left alone: $($q[3])" } }

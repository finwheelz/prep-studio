# Types every question sheet into a real Excel workbook and stores what Excel shows. Needs Windows with Excel.
#   npx tsx scripts/build-bank.mts ; powershell -File scripts/excel-check.ps1 ; npx tsx scripts/build-bank.mts
$ErrorActionPreference = 'Stop'
$spec = Get-Content 'node_modules/.cache/excel-sheets.json' -Raw -Encoding UTF8 | ConvertFrom-Json
$xl = New-Object -ComObject Excel.Application; $xl.Visible = $false; $xl.DisplayAlerts = $false
$out = [ordered]@{}
try {
  foreach ($p in $spec.PSObject.Properties) {
    $s = $p.Value; $wb = $xl.Workbooks.Add(); $ws = $wb.Worksheets.Item(1); $r = 0; $w = 0
    foreach ($row in $s.cells) { $r++; $c = 0; foreach ($v in $row) { $c++; if ($null -ne $v -and "$v" -ne '') { if ($v -is [string]) { $ws.Cells.Item($r, $c).Formula = $v } else { $ws.Cells.Item($r, $c).Value2 = [double]$v } } }; if ($c -gt $w) { $w = $c } }
    if ($s.pivot) {
      $src = $ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item($r, $w)); $pc = $wb.PivotCaches().Create(1, $src); $pt = $pc.CreatePivotTable($ws.Range('H3'), 'p')
      $pt.PivotFields($s.pivot.row).Orientation = 1
      if ($s.pivot.calc) { [void]$pt.CalculatedFields().Add($s.pivot.value, '=' + $s.pivot.calc) }
      $fn = if ($s.pivot.fn -eq 'average') { -4106 } else { -4157 }
      [void]$pt.AddDataField($pt.PivotFields($s.pivot.value), 'v', $fn)
      if ($s.pivot.read -eq 'Grand Total') { $t = $pt.TableRange1; $val = $t.Cells.Item($t.Rows.Count, 2).Text } else { $val = $pt.GetPivotData('v', $s.pivot.row, $s.pivot.read).Text }
    } else {
      $cell = $ws.Range($s.at); $cell.Formula2 = $s.formula
      if ($s.copyTo) { [void]$cell.Copy($ws.Range($s.copyTo)); $cell = $ws.Range($s.copyTo) }
      if ($s.insertCol) { [void]$ws.Columns.Item([int]$s.insertCol).Insert() }
      $val = $cell.Text
    }
    $out[$p.Name] = [string]$val; $wb.Close($false)
  }
} finally { $xl.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($xl) }
$json = $out | ConvertTo-Json
[IO.File]::WriteAllText((Join-Path (Get-Location) 'content/excel-results.json'), $json + "`n")
$json

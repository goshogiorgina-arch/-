$url = "https://oixkmclekjfdzlcofolj.supabase.co/rest/v1/courses?course_id=eq.2"
$headers = @{
    "apikey"        = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc"
    "Authorization" = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc"
    "Content-Type"  = "application/json; charset=utf-8"
}

# Read data from JSON to avoid encoding issues in the .ps1 script
$data = Get-Content -Path "d:\DPlubcho\courses_data.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$item = $data | Where-Object { $_.query -eq "?course_id=eq.2" }
$body = $item.data | ConvertTo-Json -Compress
$bytes = [System.Text.Encoding]::UTF8.GetBytes($body)

Write-Host "Updating database (ID 2)..."
Invoke-WebRequest -Uri $url -Headers $headers -Method PATCH -Body $bytes

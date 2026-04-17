$baseUrl = "https://oixkmclekjfdzlcofolj.supabase.co/rest/v1/courses"
$headers = @{
    "apikey"        = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc"
    "Authorization" = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc"
    "Content-Type"  = "application/json; charset=utf-8"
    "Prefer"        = "return=representation"
}

$jsonData = Get-Content -Path "d:\DPlubcho\courses_data.json" -Raw -Encoding UTF8 | ConvertFrom-Json

foreach ($item in $jsonData) {
    $body = $item.data | ConvertTo-Json -Compress
    $encodedBody = [System.Text.Encoding]::UTF8.GetBytes($body)
    
    if ($item.action -eq "patch") {
        Write-Host "Patching $($item.query)..."
        Invoke-RestMethod -Uri "$baseUrl$($item.query)" -Headers $headers -Method PATCH -Body $encodedBody
    }
    else {
        Write-Host "Posting new course..."
        Invoke-RestMethod -Uri $baseUrl -Headers $headers -Method POST -Body $encodedBody
    }
}

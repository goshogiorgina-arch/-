$baseUrl = "https://oixkmclekjfdzlcofolj.supabase.co/rest/v1/courses"
$headers = @{
    "apikey"        = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc"
    "Authorization" = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc"
    "Content-Type"  = "application/json; charset=utf-8"
    "Prefer"        = "return=representation"
}

# Update ID 2 - Changing title to something else to break the duplicate
$patchBody = @{
    "title" = "Български език за 7. клас"
} | ConvertTo-Json
$encodedBody = [System.Text.Encoding]::UTF8.GetBytes($patchBody)

Write-Host "Updating course ID 2..."
Invoke-RestMethod -Uri "$baseUrl?course_id=eq.2" -Headers $headers -Method PATCH -Body $encodedBody

$url = "https://oixkmclekjfdzlcofolj.supabase.co/rest/v1/courses?course_id=eq.2"
$headers = @{
    "apikey"        = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc"
    "Authorization" = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc"
    "Content-Type"  = "application/json; charset=utf-8"
}
$body = @{
    "title"            = "Български език за 7. клас"
    "description"      = "Граматика, Литература и Правопис. Подготовка за НВО."
    "difficulty_level" = 2
} | ConvertTo-Json

$bytes = [System.Text.Encoding]::UTF8.GetBytes($body)

Write-Host "Patching ID 2..."
Invoke-WebRequest -Uri $url -Headers $headers -Method PATCH -Body $bytes

namespace Starter.Api;

/// <summary>
/// Serves the finished pages in wwwroot. The name of a file is its address:
/// login.html answers /login, and app/projects/[id].html answers /app/projects/ with any id.
/// </summary>
public static class Pages
{
    public static void MapPages(this WebApplication app)
    {
        var root = app.Environment.WebRootPath;
        // Browsers ask each time whether a file has changed, so nobody works with an old script.
        var options = new StaticFileOptions { OnPrepareResponse = file => file.Context.Response.Headers.CacheControl = "no-cache" };

        app.UseStaticFiles(options);
        foreach (var path in Directory.EnumerateFiles(root, "*.html", SearchOption.AllDirectories))
        {
            var file = Path.GetRelativePath(root, path).Replace('\\', '/');
            var address = file[..^".html".Length].Replace('[', '{').Replace(']', '}');
            address = address == "index" ? "" : address.EndsWith("/index") ? address[..^"/index".Length] : address;
            app.MapFallbackToFile($"/{address}", file, options);
        }

        app.MapFallback(async context =>
        {
            context.Response.StatusCode = StatusCodes.Status404NotFound;
            if (!context.Request.Path.StartsWithSegments("/api"))
            {
                context.Response.ContentType = "text/html; charset=utf-8";
                await context.Response.SendFileAsync(Path.Combine(root, "404.html"));
            }
        });
    }
}

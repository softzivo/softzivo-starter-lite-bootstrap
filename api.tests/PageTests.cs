using System.Net;

namespace Starter.Api.Tests;

public sealed class PageTests : IDisposable
{
    private readonly TestApp _app = new();

    public void Dispose() => _app.Dispose();

    [Theory]
    [InlineData("/", "Plumline: keep every project straight")]
    [InlineData("/login", "Log in | Plumline")]
    [InlineData("/app", "Overview | Plumline")]
    [InlineData("/app/projects", "Projects | Plumline")]
    [InlineData("/app/projects/any-id", "Project | Plumline")]
    [InlineData("/join/any-secret", "Join the team | Plumline")]
    public async Task Address_shows_its_page(string address, string title)
    {
        var html = await _app.CreateClient().GetStringAsync(address);

        Assert.Contains($"<title>{title}</title>", html);
    }

    [Fact]
    public async Task Unknown_address_shows_the_not_found_page()
    {
        var response = await _app.CreateClient().GetAsync("/no/such/page");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("text/html", response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task Unknown_api_address_answers_with_json()
    {
        var response = await _app.CreateClient().GetAsync("/api/no-such-thing");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }
}
